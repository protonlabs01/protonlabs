import { Request, Response } from 'express';
import { db } from '../db/connection.js';

export async function getCreditInfo(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authenticated',
        },
      });
    }

    // Get user and customer info
    const user = await db
      .selectFrom('users')
      .innerJoin('customers', 'customers.id', 'users.customer_id')
      .select([
        'customers.id as customer_id',
        'customers.organization_name',
        'customers.has_credit',
        'customers.credit_limit',
        'customers.payment_terms',
      ])
      .where('users.id', '=', userId)
      .where('users.role', '=', 'customer')
      .executeTakeFirst();

    if (!user) {
      return res.status(404).json({
        error: {
          code: 'CUSTOMER_NOT_FOUND',
          message: 'Customer account not found',
        },
      });
    }

    if (!user.has_credit) {
      return res.json({
        has_credit: false,
        credit_limit: 0,
        available_credit: 0,
        outstanding_balance: 0,
        payment_terms: null,
      });
    }

    // Calculate outstanding balance
    const result = await db
      .selectFrom('invoices')
      .select(db.fn.sum<number>('invoices.total').as('outstanding'))
      .where('customer_id', '=', user.customer_id)
      .where('payment_status', '=', 'unpaid')
      .executeTakeFirst();

    const outstanding = Number(result?.outstanding || 0);
    const creditLimit = Number(user.credit_limit || 0);
    const available = creditLimit - outstanding;

    res.json({
      has_credit: true,
      credit_limit: creditLimit,
      available_credit: Math.max(0, available),
      outstanding_balance: outstanding,
      payment_terms: user.payment_terms,
      organization_name: user.organization_name,
    });
  } catch (error) {
    console.error('Get credit info error:', error);
    res.status(500).json({
      error: {
        code: 'GET_CREDIT_ERROR',
        message: 'Failed to get credit information',
      },
    });
  }
}
