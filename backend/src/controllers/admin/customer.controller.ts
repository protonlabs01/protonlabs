import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { z } from 'zod';

const setCreditSchema = z.object({
  credit_limit: z.number().min(0),
  payment_terms: z.enum(['net_15', 'net_30', 'net_45', 'net_60']),
});

export async function listCustomers(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const [customers, countResult] = await Promise.all([
      db
        .selectFrom('customers')
        .leftJoin('users', 'users.customer_id', 'customers.id')
        .select([
          'customers.id',
          'customers.organization_name',
          'customers.contact_person_name',
          'customers.email',
          'customers.phone',
          'customers.gstin',
          'customers.has_credit',
          'customers.credit_limit',
          'customers.payment_terms',
          'customers.created_at',
          'users.is_active',
        ])
        .groupBy([
          'customers.id',
          'customers.organization_name',
          'customers.contact_person_name',
          'customers.email',
          'customers.phone',
          'customers.gstin',
          'customers.has_credit',
          'customers.credit_limit',
          'customers.payment_terms',
          'customers.created_at',
          'users.is_active',
        ])
        .orderBy('customers.created_at', 'desc')
        .limit(limit)
        .offset(offset)
        .execute(),
      db
        .selectFrom('customers')
        .select(db.fn.countAll<number>().as('count'))
        .executeTakeFirst(),
    ]);

    const total = Number(countResult?.count || 0);
    const totalPages = Math.ceil(total / limit);

    // Calculate outstanding balance for each customer
    const customersWithCredit = await Promise.all(
      customers.map(async (customer) => {
        if (!customer.has_credit) {
          return {
            ...customer,
            outstanding_balance: 0,
            available_credit: 0,
          };
        }

        const result = await db
          .selectFrom('invoices')
          .select(db.fn.sum<number>('invoices.total').as('outstanding'))
          .where('customer_id', '=', customer.id)
          .where('payment_status', '=', 'unpaid')
          .executeTakeFirst();

        const outstanding = Number(result?.outstanding || 0);
        const available = Number(customer.credit_limit || 0) - outstanding;

        return {
          ...customer,
          outstanding_balance: outstanding,
          available_credit: Math.max(0, available),
        };
      })
    );

    res.json({
      customers: customersWithCredit,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    console.error('List customers error:', error);
    res.status(500).json({
      error: {
        code: 'LIST_CUSTOMERS_ERROR',
        message: 'Failed to list customers',
      },
    });
  }
}

export async function getCustomerDetails(req: Request, res: Response) {
  try {
    const customerId = parseInt(req.params.id);

    const customer = await db
      .selectFrom('customers')
      .leftJoin('users', 'users.customer_id', 'customers.id')
      .select([
        'customers.id',
        'customers.organization_name',
        'customers.contact_person_name',
        'customers.email',
        'customers.phone',
        'customers.gstin',
        'customers.billing_address',
        'customers.has_credit',
        'customers.credit_limit',
        'customers.payment_terms',
        'customers.created_at',
        'users.email as user_email',
        'users.is_active',
      ])
      .where('customers.id', '=', customerId)
      .groupBy([
        'customers.id',
        'customers.organization_name',
        'customers.contact_person_name',
        'customers.email',
        'customers.phone',
        'customers.gstin',
        'customers.billing_address',
        'customers.has_credit',
        'customers.credit_limit',
        'customers.payment_terms',
        'customers.created_at',
        'users.email',
        'users.is_active',
      ])
      .executeTakeFirst();

    if (!customer) {
      return res.status(404).json({
        error: {
          code: 'CUSTOMER_NOT_FOUND',
          message: 'Customer not found',
        },
      });
    }

    // Get order history
    const orders = await db
      .selectFrom('orders')
      .select([
        'id',
        'order_number',
        'payment_type',
        'payment_status',
        'subtotal',
        'gst_amount',
        'shipping_charge',
        'total',
        'status',
        'created_at',
      ])
      .where('customer_id', '=', customerId)
      .orderBy('created_at', 'desc')
      .limit(50)
      .execute();

    // Calculate credit info
    let creditInfo = {
      outstanding_balance: 0,
      available_credit: 0,
    };

    if (customer.has_credit) {
      const result = await db
        .selectFrom('invoices')
        .select(db.fn.sum<number>('invoices.total').as('outstanding'))
        .where('customer_id', '=', customerId)
        .where('payment_status', '=', 'unpaid')
        .executeTakeFirst();

      const outstanding = Number(result?.outstanding || 0);
      const available = Number(customer.credit_limit || 0) - outstanding;

      creditInfo = {
        outstanding_balance: outstanding,
        available_credit: Math.max(0, available),
      };
    }

    res.json({
      customer: {
        ...customer,
        ...creditInfo,
      },
      orders,
    });
  } catch (error) {
    console.error('Get customer details error:', error);
    res.status(500).json({
      error: {
        code: 'GET_CUSTOMER_ERROR',
        message: 'Failed to get customer details',
      },
    });
  }
}

export async function setCustomerCredit(req: Request, res: Response) {
  try {
    const customerId = parseInt(req.params.id);
    const validation = setCreditSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: validation.error.errors,
        },
      });
    }

    const { credit_limit, payment_terms } = validation.data;

    // Check if customer exists
    const customer = await db
      .selectFrom('customers')
      .select(['id'])
      .where('id', '=', customerId)
      .executeTakeFirst();

    if (!customer) {
      return res.status(404).json({
        error: {
          code: 'CUSTOMER_NOT_FOUND',
          message: 'Customer not found',
        },
      });
    }

    // Update customer credit
    await db
      .updateTable('customers')
      .set({
        has_credit: true,
        credit_limit,
        payment_terms,
        updated_at: new Date().toISOString(),
      })
      .where('id', '=', customerId)
      .execute();

    // Get updated customer with credit info
    const updatedCustomer = await db
      .selectFrom('customers')
      .select([
        'id',
        'organization_name',
        'has_credit',
        'credit_limit',
        'payment_terms',
      ])
      .where('id', '=', customerId)
      .executeTakeFirst();

    const result = await db
      .selectFrom('invoices')
      .select(db.fn.sum<number>('invoices.total').as('outstanding'))
      .where('customer_id', '=', customerId)
      .where('payment_status', '=', 'unpaid')
      .executeTakeFirst();

    const outstanding = Number(result?.outstanding || 0);
    const available = credit_limit - outstanding;

    res.json({
      customer: {
        ...updatedCustomer,
        outstanding_balance: outstanding,
        available_credit: Math.max(0, available),
      },
      message: 'Credit approved successfully',
    });
  } catch (error) {
    console.error('Set customer credit error:', error);
    res.status(500).json({
      error: {
        code: 'SET_CREDIT_ERROR',
        message: 'Failed to set customer credit',
      },
    });
  }
}
