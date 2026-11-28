import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import path from 'path';
import fs from 'fs';

/**
 * List customer's invoices
 * GET /api/invoices
 */
export async function listInvoices(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Get customer_id from user
    const user = await db
      .selectFrom('users')
      .select(['customer_id'])
      .where('id', '=', userId)
      .where('role', '=', 'customer')
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Customer access required' } });
    }

    // Get invoices with order details
    const invoices = await db
      .selectFrom('invoices')
      .innerJoin('orders', 'invoices.order_id', 'orders.id')
      .select([
        'invoices.id',
        'invoices.invoice_number',
        'invoices.order_id',
        'invoices.invoice_date',
        'invoices.due_date',
        'invoices.subtotal',
        'invoices.cgst_amount',
        'invoices.sgst_amount',
        'invoices.igst_amount',
        'invoices.total',
        'invoices.payment_status',
        'invoices.pdf_url',
        'orders.order_number',
      ])
      .where('invoices.customer_id', '=', user.customer_id)
      .orderBy('invoices.created_at', 'desc')
      .execute();

    return res.json({ invoices });
  } catch (error: any) {
    console.error('List invoices error:', error);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to list invoices' } });
  }
}

/**
 * Get invoice details
 * GET /api/invoices/:id
 */
export async function getInvoice(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const invoiceId = parseInt(req.params.id);

    // Get invoice with order and customer details
    const invoice = await db
      .selectFrom('invoices')
      .innerJoin('orders', 'invoices.order_id', 'orders.id')
      .innerJoin('customers', 'invoices.customer_id', 'customers.id')
      .select([
        'invoices.id',
        'invoices.invoice_number',
        'invoices.order_id',
        'invoices.customer_id',
        'invoices.invoice_date',
        'invoices.due_date',
        'invoices.subtotal',
        'invoices.cgst_amount',
        'invoices.sgst_amount',
        'invoices.igst_amount',
        'invoices.total',
        'invoices.payment_status',
        'invoices.pdf_url',
        'orders.order_number',
        'customers.organization_name',
      ])
      .where('invoices.id', '=', invoiceId)
      .executeTakeFirst();

    if (!invoice) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invoice not found' } });
    }

    // Verify user has access to this invoice
    const user = await db
      .selectFrom('users')
      .select(['customer_id', 'role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
    }

    // Allow if admin or if customer owns this invoice
    if (user.role !== 'admin' && user.customer_id !== invoice.customer_id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
    }

    return res.json({ invoice });
  } catch (error: any) {
    console.error('Get invoice error:', error);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to get invoice' } });
  }
}

/**
 * Download invoice PDF
 * GET /api/invoices/:id/pdf
 */
export async function downloadInvoicePDF(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const invoiceId = parseInt(req.params.id);

    // Get invoice
    const invoice = await db
      .selectFrom('invoices')
      .select(['id', 'customer_id', 'pdf_url', 'invoice_number'])
      .where('id', '=', invoiceId)
      .executeTakeFirst();

    if (!invoice) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invoice not found' } });
    }

    // Verify user has access
    const user = await db
      .selectFrom('users')
      .select(['customer_id', 'role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
    }

    if (user.role !== 'admin' && user.customer_id !== invoice.customer_id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
    }

    if (!invoice.pdf_url) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invoice PDF not available' } });
    }

    // Serve PDF file
    const filePath = path.join(process.cwd(), invoice.pdf_url);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Invoice PDF file not found' } });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoice_number}.pdf"`);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error: any) {
    console.error('Download invoice PDF error:', error);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to download invoice' } });
  }
}
