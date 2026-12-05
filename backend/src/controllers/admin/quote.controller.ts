import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { sql } from 'kysely';
import { z } from 'zod';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { emailService } from '../../services/email.service.js';

const quoteItemSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unit_price: z.number().positive(),
});

const createQuoteSchema = z.object({
  customer_id: z.number().int().positive(),
  items: z.array(quoteItemSchema).min(1),
  validity_days: z.number().int().positive().default(15),
  notes: z.string().optional(),
});

/**
 * Generate sequential quote number
 */
async function generateQuoteNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `Q-${year}-`;

  const lastQuote = await db
    .selectFrom('quotes')
    .select(['quote_number'])
    .where('quote_number', 'like', `${prefix}%`)
    .orderBy('quote_number', 'desc')
    .limit(1)
    .executeTakeFirst();

  let sequence = 1;
  if (lastQuote) {
    const lastSequence = parseInt(lastQuote.quote_number.split('-')[2]);
    sequence = lastSequence + 1;
  }

  return `${prefix}${sequence.toString().padStart(5, '0')}`;
}

/**
 * POST /api/admin/quotes
 * Create a new quote
 */
export async function createQuote(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const validation = createQuoteSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const { customer_id, items, validity_days, notes } = validation.data;

    // Get customer details for GST calculation
    const customer = await db
      .selectFrom('customers')
      .where('id', '=', customer_id)
      .select(['billing_address'])
      .executeTakeFirst();

    if (!customer) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Customer not found' },
      });
    }

    const customerState = (customer.billing_address as any).state;

    // Validate products and calculate totals
    let subtotal = 0;
    let totalGst = 0;
    const validatedItems: any[] = [];

    for (const item of items) {
      const product = await db
        .selectFrom('products')
        .where('id', '=', item.product_id)
        .select(['id', 'name', 'sku', 'hsn_code', 'pack_size', 'gst_rate'])
        .executeTakeFirst();

      if (!product) {
        return res.status(400).json({
          error: { code: 'INVALID_PRODUCT', message: `Product ${item.product_id} not found` },
        });
      }

      const itemSubtotal = item.quantity * item.unit_price;
      const itemGst = (itemSubtotal * Number(product.gst_rate)) / 100;

      subtotal += itemSubtotal;
      totalGst += itemGst;

      validatedItems.push({
        ...item,
        product_name: product.name,
        sku: product.sku,
        hsn_code: product.hsn_code,
        pack_size: product.pack_size,
        gst_rate: Number(product.gst_rate),
      });
    }

    const total = subtotal + totalGst;

    // Generate quote number
    const quoteNumber = await generateQuoteNumber();

    // Calculate expiry date
    const issuedDate = new Date();
    const expiresAt = new Date(issuedDate);
    expiresAt.setDate(expiresAt.getDate() + validity_days);

    // Create quote in transaction
    const quote = await db.transaction().execute(async (trx) => {
      const newQuote = await trx
        .insertInto('quotes')
        .values({
          quote_number: quoteNumber,
          customer_id,
          subtotal: sql`${subtotal}`,
          gst_amount: sql`${totalGst}`,
          total: sql`${total}`,
          validity_days,
          issued_date: issuedDate.toISOString().split('T')[0],
          expires_at: expiresAt.toISOString().split('T')[0],
          status: 'pending',
          notes: notes || null,
          created_by: userId,
        })
        .returningAll()
        .executeTakeFirst();

      // Insert quote items
      for (const item of validatedItems) {
        await trx
          .insertInto('quote_items')
          .values({
            quote_id: newQuote!.id,
            product_id: item.product_id,
            product_name: item.product_name,
            hsn_code: item.hsn_code,
            pack_size: item.pack_size,
            quantity: item.quantity,
            unit_price: sql`${item.unit_price}`,
            gst_rate: sql`${item.gst_rate}`,
            line_total: sql`${item.quantity * item.unit_price * (1 + item.gst_rate / 100)}`,
          })
          .execute();
      }

      return newQuote;
    });

    return res.status(201).json({
      quote,
      message: 'Quote created successfully',
    });
  } catch (error: any) {
    console.error('Create quote error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create quote' },
    });
  }
}

/**
 * PUT /api/admin/quotes/:id
 * Update an existing quote (only if status is pending)
 */
export async function updateQuote(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const quoteId = parseInt(req.params.id);
    const validation = createQuoteSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const { customer_id, items, validity_days, notes } = validation.data;

    // Check if quote exists and is still pending
    const existingQuote = await db
      .selectFrom('quotes')
      .select(['id', 'status'])
      .where('id', '=', quoteId)
      .executeTakeFirst();

    if (!existingQuote) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Quote not found' },
      });
    }

    if (existingQuote.status !== 'pending') {
      return res.status(400).json({
        error: { code: 'INVALID_STATUS', message: 'Only pending quotes can be edited' },
      });
    }

    // Get customer details for GST calculation
    const customer = await db
      .selectFrom('customers')
      .where('id', '=', customer_id)
      .select(['billing_address'])
      .executeTakeFirst();

    if (!customer) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Customer not found' },
      });
    }

    // Validate products and calculate totals
    let subtotal = 0;
    let totalGst = 0;
    const validatedItems: any[] = [];

    for (const item of items) {
      const product = await db
        .selectFrom('products')
        .where('id', '=', item.product_id)
        .select(['id', 'name', 'hsn_code', 'pack_size', 'gst_rate'])
        .executeTakeFirst();

      if (!product) {
        return res.status(400).json({
          error: { code: 'INVALID_PRODUCT', message: `Product ${item.product_id} not found` },
        });
      }

      const itemSubtotal = item.quantity * item.unit_price;
      const itemGst = (itemSubtotal * Number(product.gst_rate)) / 100;

      subtotal += itemSubtotal;
      totalGst += itemGst;

      validatedItems.push({
        ...item,
        product_name: product.name,
        hsn_code: product.hsn_code,
        pack_size: product.pack_size,
        gst_rate: Number(product.gst_rate),
      });
    }

    const total = subtotal + totalGst;

    // Calculate expiry date
    const issuedDate = new Date();
    const expiresAt = new Date(issuedDate);
    expiresAt.setDate(expiresAt.getDate() + validity_days);

    // Update quote in transaction
    const quote = await db.transaction().execute(async (trx) => {
      // Update quote
      const updatedQuote = await trx
        .updateTable('quotes')
        .set({
          customer_id,
          subtotal: sql`${subtotal}`,
          gst_amount: sql`${totalGst}`,
          total: sql`${total}`,
          validity_days,
          issued_date: issuedDate.toISOString().split('T')[0],
          expires_at: expiresAt.toISOString().split('T')[0],
          notes: notes || null,
        })
        .where('id', '=', quoteId)
        .returningAll()
        .executeTakeFirst();

      // Delete existing items
      await trx
        .deleteFrom('quote_items')
        .where('quote_id', '=', quoteId)
        .execute();

      // Insert new items
      for (const item of validatedItems) {
        await trx
          .insertInto('quote_items')
          .values({
            quote_id: quoteId,
            product_id: item.product_id,
            product_name: item.product_name,
            hsn_code: item.hsn_code,
            pack_size: item.pack_size,
            quantity: item.quantity,
            unit_price: sql`${item.unit_price}`,
            gst_rate: sql`${item.gst_rate}`,
            line_total: sql`${item.quantity * item.unit_price * (1 + item.gst_rate / 100)}`,
          })
          .execute();
      }

      return updatedQuote;
    });

    return res.json({
      quote,
      message: 'Quote updated successfully',
    });
  } catch (error: any) {
    console.error('Update quote error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update quote' },
    });
  }
}

/**
 * GET /api/admin/quotes
 * List all quotes with filters
 */
export async function listQuotes(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const { status, customer_id } = req.query;

    let query = db
      .selectFrom('quotes')
      .innerJoin('customers', 'quotes.customer_id', 'customers.id')
      .leftJoin('quote_items', 'quote_items.quote_id', 'quotes.id')
      .select([
        'quotes.id',
        'quotes.quote_number',
        'quotes.customer_id',
        'quotes.total',
        'quotes.status',
        'quotes.issued_date',
        'quotes.expires_at',
        'quotes.created_at',
        'customers.organization_name as customer_name',
        db.fn.count<number>('quote_items.id').as('items_count'),
      ])
      .groupBy([
        'quotes.id',
        'quotes.quote_number',
        'quotes.customer_id',
        'quotes.total',
        'quotes.status',
        'quotes.issued_date',
        'quotes.expires_at',
        'quotes.created_at',
        'customers.organization_name',
      ])
      .orderBy('quotes.created_at', 'desc');

    if (status && typeof status === 'string') {
      query = query.where('quotes.status', '=', status as any);
    }

    if (customer_id && typeof customer_id === 'string') {
      query = query.where('quotes.customer_id', '=', parseInt(customer_id));
    }

    const quotes = await query.execute();

    // Format the response to match frontend expectations
    const formattedQuotes = quotes.map((quote) => ({
      ...quote,
      items_count: Number(quote.items_count || 0),
      valid_until: quote.expires_at,
    }));

    return res.json({ quotes: formattedQuotes });
  } catch (error: any) {
    console.error('List quotes error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to list quotes' },
    });
  }
}

/**
 * GET /api/admin/quotes/:id
 * Get quote details with items
 */
export async function getQuote(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const quoteId = parseInt(req.params.id);

    const quote = await db
      .selectFrom('quotes')
      .innerJoin('customers', 'quotes.customer_id', 'customers.id')
      .where('quotes.id', '=', quoteId)
      .select([
        'quotes.id',
        'quotes.quote_number',
        'quotes.customer_id',
        'quotes.subtotal',
        'quotes.gst_amount',
        'quotes.total',
        'quotes.validity_days',
        'quotes.issued_date',
        'quotes.expires_at',
        'quotes.status',
        'quotes.accepted_at',
        'quotes.notes',
        'quotes.created_at',
        'customers.organization_name',
        'customers.email',
        'customers.phone',
        'customers.billing_address',
        'customers.gstin',
      ])
      .executeTakeFirst();

    if (!quote) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Quote not found' },
      });
    }

    const items = await db
      .selectFrom('quote_items')
      .where('quote_id', '=', quoteId)
      .selectAll()
      .execute();

    return res.json({ quote, items });
  } catch (error: any) {
    console.error('Get quote error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get quote' },
    });
  }
}

/**
 * GET /api/admin/quotes/:id/pdf
 * Generate and download quote PDF
 */
export async function generateQuotePDF(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const quoteId = parseInt(req.params.id);

    // Get quote with customer details
    const quote = await db
      .selectFrom('quotes')
      .innerJoin('customers', 'quotes.customer_id', 'customers.id')
      .where('quotes.id', '=', quoteId)
      .select([
        'quotes.quote_number',
        'quotes.issued_date',
        'quotes.expires_at',
        'quotes.subtotal',
        'quotes.gst_amount',
        'quotes.total',
        'quotes.notes',
        'customers.organization_name',
        'customers.billing_address',
        'customers.gstin',
      ])
      .executeTakeFirst();

    if (!quote) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Quote not found' },
      });
    }

    const items = await db
      .selectFrom('quote_items')
      .where('quote_id', '=', quoteId)
      .selectAll()
      .execute();

    // Generate PDF
    const doc = new PDFDocument({ margin: 50 });
    const fileName = `quote-${quote.quote_number}.pdf`;
    const filePath = path.join(process.cwd(), 'uploads', 'quotes', fileName);

    // Ensure directory exists
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(20).text('QUOTATION', { align: 'center' });
    doc.moveDown();

    // Company info
    doc.fontSize(12).text('Proton Labs', { continued: false });
    doc.fontSize(10).text('Chemical Supplies for Labs & Hospitals');
    doc.moveDown();

    // Quote details
    doc.fontSize(10);
    doc.text(`Quote Number: ${quote.quote_number}`);
    doc.text(`Issue Date: ${new Date(quote.issued_date).toLocaleDateString()}`);
    doc.text(`Valid Until: ${new Date(quote.expires_at).toLocaleDateString()}`);
    doc.moveDown();

    // Customer details
    doc.text('Bill To:');
    doc.text(quote.organization_name);
    const address = quote.billing_address as any;
    doc.text(`${address.street}, ${address.city}`);
    doc.text(`${address.state} - ${address.postal_code}`);
    doc.text(`GSTIN: ${quote.gstin}`);
    doc.moveDown();

    // Items table
    const tableTop = doc.y;
    doc.fontSize(10).text('Item', 50, tableTop);
    doc.text('HSN', 250, tableTop);
    doc.text('Qty', 320, tableTop);
    doc.text('Price', 380, tableTop);
    doc.text('Total', 480, tableTop, { align: 'right' });

    doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

    let yPosition = tableTop + 25;
    items.forEach((item) => {
      doc.text(item.product_name, 50, yPosition, { width: 190 });
      doc.text(item.hsn_code || '-', 250, yPosition);
      doc.text(item.quantity.toString(), 320, yPosition);
      doc.text(`₹${Number(item.unit_price).toFixed(2)}`, 380, yPosition);
      doc.text(`₹${Number(item.line_total).toFixed(2)}`, 480, yPosition, { align: 'right' });
      yPosition += 25;
    });

    doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
    yPosition += 15;

    // Totals
    doc.text('Subtotal:', 380, yPosition);
    doc.text(`₹${Number(quote.subtotal).toFixed(2)}`, 480, yPosition, { align: 'right' });
    yPosition += 20;

    doc.text('GST:', 380, yPosition);
    doc.text(`₹${Number(quote.gst_amount).toFixed(2)}`, 480, yPosition, { align: 'right' });
    yPosition += 20;

    doc.fontSize(12).text('Total:', 380, yPosition);
    doc.text(`₹${Number(quote.total).toFixed(2)}`, 480, yPosition, { align: 'right' });

    if (quote.notes) {
      doc.moveDown(2);
      doc.fontSize(10).text('Notes:', { underline: true });
      doc.text(quote.notes);
    }

    doc.end();

    stream.on('finish', () => {
      res.download(filePath, fileName);
    });

    stream.on('error', (err) => {
      console.error('PDF generation error:', err);
      res.status(500).json({
        error: { code: 'PDF_ERROR', message: 'Failed to generate PDF' },
      });
    });
  } catch (error: any) {
    console.error('Generate quote PDF error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to generate quote PDF' },
    });
  }
}

/**
 * POST /api/admin/quotes/:id/email
 * Email quote PDF to customer
 */
export async function emailQuote(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const quoteId = parseInt(req.params.id);

    // Get quote with customer details
    const quote = await db
      .selectFrom('quotes')
      .innerJoin('customers', 'quotes.customer_id', 'customers.id')
      .where('quotes.id', '=', quoteId)
      .select([
        'quotes.quote_number',
        'quotes.total',
        'quotes.issued_date',
        'quotes.expires_at',
        'customers.organization_name',
        'customers.email',
        'customers.contact_person_name',
      ])
      .executeTakeFirst();

    if (!quote) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Quote not found' },
      });
    }

    // Send email (simplified - in production would attach PDF)
    await emailService.sendEmail({
      to: quote.email,
      subject: `Quotation ${quote.quote_number} from Proton Labs`,
      html: `
        <p>Dear ${quote.contact_person_name || quote.organization_name},</p>
        <p>Please find attached your quotation <strong>${quote.quote_number}</strong>.</p>
        <p><strong>Total Amount:</strong> ₹${Number(quote.total).toFixed(2)}</p>
        <p><strong>Valid Until:</strong> ${new Date(quote.expires_at).toLocaleDateString()}</p>
        <p>To accept this quote, please log in to your account.</p>
        <p>Thank you for your business!</p>
        <p>Best regards,<br>Proton Labs Team</p>
      `,
    });

    return res.json({ message: 'Quote emailed successfully' });
  } catch (error: any) {
    console.error('Email quote error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to email quote' },
    });
  }
}
