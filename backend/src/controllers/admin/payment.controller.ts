import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { sql } from 'kysely';
import { z } from 'zod';

const recordPaymentSchema = z.object({
  invoice_id: z.number().int().positive(),
  amount: z.number().positive(),
  payment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  payment_method: z.enum(['bank_transfer', 'check', 'cash', 'online']),
  reference_number: z.string().optional(),
  notes: z.string().optional(),
});

/**
 * POST /api/admin/payments
 * Record payment against an invoice
 */
export async function recordPayment(req: Request, res: Response) {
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

    // Validate input
    const validation = recordPaymentSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const { invoice_id, amount, payment_date, payment_method, reference_number, notes } = validation.data;

    // Get invoice details
    const invoice = await db
      .selectFrom('invoices')
      .where('id', '=', invoice_id)
      .select(['id', 'customer_id', 'total', 'payment_status', 'invoice_number'])
      .executeTakeFirst();

    if (!invoice) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Invoice not found' },
      });
    }

    if (invoice.payment_status === 'paid') {
      return res.status(400).json({
        error: { code: 'ALREADY_PAID', message: 'Invoice is already marked as paid' },
      });
    }

    // Calculate total payments already recorded for this invoice
    const existingPaymentsResult = await db
      .selectFrom('payments')
      .select(db.fn.sum<number>('amount').as('total_paid'))
      .where('invoice_id', '=', invoice_id)
      .executeTakeFirst();

    const totalPaid = Number(existingPaymentsResult?.total_paid || 0);
    const remaining = Number(invoice.total) - totalPaid;

    // Validate payment amount
    if (amount > remaining) {
      return res.status(400).json({
        error: {
          code: 'AMOUNT_EXCEEDS_REMAINING',
          message: `Payment amount exceeds remaining balance. Remaining: ₹${remaining.toFixed(2)}`,
        },
      });
    }

    // Record payment in transaction
    await db.transaction().execute(async (trx) => {
      // Insert payment record
      await trx
        .insertInto('payments')
        .values({
          invoice_id,
          customer_id: invoice.customer_id,
          amount: sql`${amount}`,
          payment_date,
          payment_method,
          reference_number: reference_number || null,
          notes: notes || null,
          recorded_by: userId,
        })
        .execute();

      // Check if invoice is now fully paid
      const newTotalPaid = totalPaid + amount;
      if (Math.abs(newTotalPaid - Number(invoice.total)) < 0.01) {
        // Invoice is fully paid
        await trx
          .updateTable('invoices')
          .set({
            payment_status: 'paid',
            paid_at: sql`now()`,
          })
          .where('id', '=', invoice_id)
          .execute();
      }
    });

    return res.status(201).json({
      message: 'Payment recorded successfully',
      remaining_balance: Math.max(0, remaining - amount),
    });
  } catch (error: any) {
    console.error('Record payment error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to record payment' },
    });
  }
}

/**
 * GET /api/admin/payments
 * List all payments with filters
 */
export async function listPayments(req: Request, res: Response) {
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

    const { customer_id, invoice_id, start_date, end_date, payment_method } = req.query;

    let query = db
      .selectFrom('payments')
      .innerJoin('invoices', 'payments.invoice_id', 'invoices.id')
      .innerJoin('customers', 'payments.customer_id', 'customers.id')
      .leftJoin('users', 'payments.recorded_by', 'users.id')
      .select([
        'payments.id',
        'payments.invoice_id',
        'payments.amount',
        'payments.payment_date',
        'payments.payment_method',
        'payments.reference_number',
        'payments.notes',
        'payments.created_at',
        'invoices.invoice_number',
        'invoices.order_id',
        'customers.organization_name',
        'users.email as recorded_by_email',
      ])
      .orderBy('payments.payment_date', 'desc');

    // Apply filters
    if (customer_id && typeof customer_id === 'string') {
      query = query.where('payments.customer_id', '=', parseInt(customer_id));
    }

    if (invoice_id && typeof invoice_id === 'string') {
      query = query.where('payments.invoice_id', '=', parseInt(invoice_id));
    }

    if (start_date && typeof start_date === 'string') {
      query = query.where('payments.payment_date', '>=', start_date);
    }

    if (end_date && typeof end_date === 'string') {
      query = query.where('payments.payment_date', '<=', end_date);
    }

    if (payment_method && typeof payment_method === 'string') {
      query = query.where('payments.payment_method', '=', payment_method as any);
    }

    const payments = await query.execute();

    return res.json({ payments });
  } catch (error: any) {
    console.error('List payments error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to list payments' },
    });
  }
}

/**
 * GET /api/admin/payments/invoice/:invoiceId
 * Get payments for a specific invoice
 */
export async function getInvoicePayments(req: Request, res: Response) {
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

    const invoiceId = parseInt(req.params.invoiceId);

    // Get invoice
    const invoice = await db
      .selectFrom('invoices')
      .where('id', '=', invoiceId)
      .select(['id', 'invoice_number', 'total', 'payment_status'])
      .executeTakeFirst();

    if (!invoice) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Invoice not found' },
      });
    }

    // Get payments for this invoice
    const payments = await db
      .selectFrom('payments')
      .leftJoin('users', 'payments.recorded_by', 'users.id')
      .where('payments.invoice_id', '=', invoiceId)
      .select([
        'payments.id',
        'payments.amount',
        'payments.payment_date',
        'payments.payment_method',
        'payments.reference_number',
        'payments.notes',
        'payments.created_at',
        'users.email as recorded_by_email',
      ])
      .orderBy('payments.payment_date', 'desc')
      .execute();

    // Calculate totals
    const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const remaining = Number(invoice.total) - totalPaid;

    return res.json({
      invoice: {
        id: invoice.id,
        invoice_number: invoice.invoice_number,
        total: Number(invoice.total),
        payment_status: invoice.payment_status,
      },
      payments,
      summary: {
        total_paid: totalPaid,
        remaining_balance: Math.max(0, remaining),
      },
    });
  } catch (error: any) {
    console.error('Get invoice payments error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get invoice payments' },
    });
  }
}

/**
 * GET /api/admin/customers/:customerId/outstanding
 * Get customer's outstanding balance and credit availability
 */
export async function getCustomerOutstanding(req: Request, res: Response) {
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

    const customerId = parseInt(req.params.customerId);

    // Get customer
    const customer = await db
      .selectFrom('customers')
      .where('id', '=', customerId)
      .select(['id', 'organization_name', 'has_credit', 'credit_limit'])
      .executeTakeFirst();

    if (!customer) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Customer not found' },
      });
    }

    // Calculate outstanding balance from unpaid invoices
    const outstandingResult = await db
      .selectFrom('invoices')
      .select(db.fn.sum<number>('invoices.total').as('outstanding'))
      .where('customer_id', '=', customerId)
      .where('payment_status', '=', 'unpaid')
      .executeTakeFirst();

    const outstanding = Number(outstandingResult?.outstanding || 0);
    const creditLimit = Number(customer.credit_limit || 0);
    const availableCredit = customer.has_credit ? creditLimit - outstanding : 0;

    // Get unpaid invoices
    const unpaidInvoices = await db
      .selectFrom('invoices')
      .where('customer_id', '=', customerId)
      .where('payment_status', '=', 'unpaid')
      .select([
        'id',
        'invoice_number',
        'invoice_date',
        'due_date',
        'total',
      ])
      .orderBy('due_date', 'asc')
      .execute();

    return res.json({
      customer: {
        id: customer.id,
        organization_name: customer.organization_name,
        has_credit: customer.has_credit,
        credit_limit: creditLimit,
      },
      outstanding_balance: outstanding,
      available_credit: Math.max(0, availableCredit),
      unpaid_invoices: unpaidInvoices.map(inv => ({
        ...inv,
        total: Number(inv.total),
      })),
    });
  } catch (error: any) {
    console.error('Get customer outstanding error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get customer outstanding balance' },
    });
  }
}
