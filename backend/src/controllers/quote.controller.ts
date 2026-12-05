import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { sql } from 'kysely';
import { z } from 'zod';

const acceptQuoteSchema = z.object({
  payment_type: z.enum(['razorpay', 'credit', 'bank_transfer']),
  shipping_address: z.object({
    street: z.string(),
    city: z.string(),
    state: z.string(),
    postal_code: z.string(),
  }),
  bank_transfer_proof_url: z.string().optional(),
});

/**
 * GET /api/quotes
 * List customer's quotes
 */
export async function listCustomerQuotes(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Get customer ID from user
    const user = await db
      .selectFrom('users')
      .select(['customer_id'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(400).json({
        error: { code: 'NOT_CUSTOMER', message: 'User is not associated with a customer' },
      });
    }

    const quotes = await db
      .selectFrom('quotes')
      .where('customer_id', '=', user.customer_id)
      .select([
        'id',
        'quote_number',
        'total',
        'status',
        'issued_date',
        'expires_at',
        'accepted_at',
        'created_at',
      ])
      .orderBy('created_at', 'desc')
      .execute();

    // Add expiry status to each quote
    const today = new Date().toISOString().split('T')[0];
    const quotesWithStatus = quotes.map((quote) => ({
      ...quote,
      is_expired: quote.expires_at < today && quote.status === 'pending',
    }));

    return res.json({ quotes: quotesWithStatus });
  } catch (error: any) {
    console.error('List customer quotes error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to list quotes' },
    });
  }
}

/**
 * GET /api/quotes/:id
 * Get quote details
 */
export async function getCustomerQuote(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['customer_id'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(400).json({
        error: { code: 'NOT_CUSTOMER', message: 'User is not associated with a customer' },
      });
    }

    const quoteId = parseInt(req.params.id);

    const quote = await db
      .selectFrom('quotes')
      .where('id', '=', quoteId)
      .where('customer_id', '=', user.customer_id)
      .selectAll()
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

    // Check if expired
    const today = new Date().toISOString().split('T')[0];
    const isExpired = quote.expires_at < today && quote.status === 'pending';

    return res.json({
      quote: { ...quote, is_expired: isExpired },
      items,
    });
  } catch (error: any) {
    console.error('Get customer quote error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get quote' },
    });
  }
}

/**
 * POST /api/quotes/:id/accept
 * Accept quote and create order
 */
export async function acceptQuote(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .leftJoin('customers', 'users.customer_id', 'customers.id')
      .where('users.id', '=', userId)
      .select([
        'users.customer_id',
        'customers.has_credit',
        'customers.credit_limit',
      ])
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(400).json({
        error: { code: 'NOT_CUSTOMER', message: 'User is not associated with a customer' },
      });
    }

    const validation = acceptQuoteSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const { payment_type, shipping_address, bank_transfer_proof_url } = validation.data;
    const quoteId = parseInt(req.params.id);

    // Validate credit payment
    if (payment_type === 'credit' && !user.has_credit) {
      return res.status(400).json({
        error: { code: 'CREDIT_NOT_AVAILABLE', message: 'Credit account not approved' },
      });
    }

    // Get quote
    const quote = await db
      .selectFrom('quotes')
      .where('id', '=', quoteId)
      .where('customer_id', '=', user.customer_id)
      .selectAll()
      .executeTakeFirst();

    if (!quote) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Quote not found' },
      });
    }

    // Check if already accepted
    if (quote.status === 'accepted') {
      return res.status(400).json({
        error: { code: 'ALREADY_ACCEPTED', message: 'Quote has already been accepted' },
      });
    }

    // Check if expired
    const today = new Date().toISOString().split('T')[0];
    if (quote.expires_at < today) {
      return res.status(400).json({
        error: { code: 'QUOTE_EXPIRED', message: 'Quote has expired' },
      });
    }

    // Get quote items
    const quoteItems = await db
      .selectFrom('quote_items')
      .where('quote_id', '=', quoteId)
      .selectAll()
      .execute();

    // For credit orders, check available credit
    let orderStatus = payment_type === 'credit' ? 'confirmed' : 'pending';
    if (payment_type === 'credit') {
      const outstandingResult = await db
        .selectFrom('invoices')
        .select(db.fn.sum<number>('invoices.total').as('outstanding'))
        .where('customer_id', '=', user.customer_id)
        .where('payment_status', '=', 'unpaid')
        .executeTakeFirst();

      const outstanding = Number(outstandingResult?.outstanding || 0);
      const creditLimit = Number(user.credit_limit || 0);
      const availableCredit = creditLimit - outstanding;

      if (Number(quote.total) > availableCredit) {
        orderStatus = 'pending_credit_review';
      }
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create order from quote in transaction
    const result = await db.transaction().execute(async (trx) => {
      // Create order
      const order = await trx
        .insertInto('orders')
        .values({
          order_number: orderNumber,
          customer_id: user.customer_id!,
          user_id: userId,
          quote_id: quoteId,
          shipping_address: JSON.stringify(shipping_address),
          payment_type,
          payment_status: payment_type === 'credit' ? 'pending' : 'pending',
          bank_transfer_proof_url: payment_type === 'bank_transfer' ? bank_transfer_proof_url || null : null,
          subtotal: quote.subtotal,
          gst_amount: quote.gst_amount,
          shipping_charge: 0,
          total: quote.total,
          status: orderStatus,
        })
        .returningAll()
        .executeTakeFirst();

      // Create order items from quote items (locked prices)
      for (const item of quoteItems) {
        // Get product SKU
        const product = await trx
          .selectFrom('products')
          .select(['sku'])
          .where('id', '=', item.product_id)
          .executeTakeFirst();

        await trx
          .insertInto('order_items')
          .values({
            order_id: order!.id,
            product_id: item.product_id,
            product_name: item.product_name,
            sku: product?.sku || '',
            hsn_code: item.hsn_code,
            pack_size: item.pack_size,
            quantity: item.quantity,
            unit_price: item.unit_price,
            gst_rate: item.gst_rate,
            line_total: item.line_total,
          })
          .execute();
      }

      // Update quote status
      await trx
        .updateTable('quotes')
        .set({
          status: 'accepted',
          accepted_at: sql`now()`,
          updated_at: sql`now()`,
        })
        .where('id', '=', quoteId)
        .execute();

      // If credit order and within limit, reduce stock
      if (payment_type === 'credit' && orderStatus === 'confirmed') {
        for (const item of quoteItems) {
          await trx
            .updateTable('products')
            .set({
              stock_quantity: sql`stock_quantity - ${item.quantity}`,
              updated_at: sql`now()`,
            })
            .where('id', '=', item.product_id)
            .execute();
        }
      }

      return order;
    });

    return res.status(201).json({
      order_id: result!.id,
      order_number: orderNumber,
      status: orderStatus,
      message: 'Quote accepted successfully',
    });
  } catch (error: any) {
    console.error('Accept quote error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to accept quote' },
    });
  }
}
