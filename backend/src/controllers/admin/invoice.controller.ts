import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { createInvoice } from '../../services/invoice.service.js';

/**
 * List all invoices (admin)
 * GET /api/admin/invoices
 */
export async function listAllInvoices(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Verify admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    // Get invoices with customer and order details
    const invoices = await db
      .selectFrom('invoices')
      .innerJoin('orders', 'invoices.order_id', 'orders.id')
      .innerJoin('customers', 'invoices.customer_id', 'customers.id')
      .select([
        'invoices.id',
        'invoices.invoice_number',
        'invoices.order_id',
        'invoices.invoice_date',
        'invoices.due_date',
        'invoices.total',
        'invoices.payment_status',
        'invoices.created_at',
        'orders.order_number',
        'customers.organization_name',
      ])
      .orderBy('invoices.created_at', 'desc')
      .execute();

    return res.json({ invoices });
  } catch (error: any) {
    console.error('List all invoices error:', error);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to list invoices' } });
  }
}

/**
 * Generate invoice for an order
 * POST /api/admin/invoices/generate/:orderId
 */
export async function generateInvoiceForOrder(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Verify admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const orderId = parseInt(req.params.orderId);

    // Check if invoice already exists for this order
    const existing = await db
      .selectFrom('invoices')
      .select(['id'])
      .where('order_id', '=', orderId)
      .executeTakeFirst();

    if (existing) {
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'Invoice already exists for this order' }
      });
    }

    // Generate invoice
    const invoiceId = await createInvoice(orderId);

    // Get the created invoice
    const invoice = await db
      .selectFrom('invoices')
      .selectAll()
      .where('id', '=', invoiceId)
      .executeTakeFirst();

    return res.status(201).json({ invoice });
  } catch (error: any) {
    console.error('Generate invoice error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: error.message || 'Failed to generate invoice' }
    });
  }
}

/**
 * Mark invoice as paid
 * POST /api/admin/invoices/:id/mark-paid
 */
export async function markInvoicePaid(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Verify admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const invoiceId = parseInt(req.params.id);

    // Update invoice
    await db
      .updateTable('invoices')
      .set({
        payment_status: 'paid',
        paid_at: new Date(),
      })
      .where('id', '=', invoiceId)
      .execute();

    return res.json({ message: 'Invoice marked as paid' });
  } catch (error: any) {
    console.error('Mark invoice paid error:', error);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to mark invoice as paid' } });
  }
}
