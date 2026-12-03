import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { sql } from 'kysely';
import { z } from 'zod';
import { createInvoice } from '../../services/invoice.service.js';
import { emailService } from '../../services/email.service.js';

const approveCreditSchema = z.object({
  approved: z.boolean(),
  rejection_reason: z.string().optional(),
});

/**
 * GET /api/admin/orders
 * List all orders with filters
 */
export async function listOrders(req: Request, res: Response) {
  try {
    const { status, payment_status, page = '1', limit = '20' } = req.query;

    let query = db
      .selectFrom('orders')
      .leftJoin('customers', 'orders.customer_id', 'customers.id')
      .select([
        'orders.id',
        'orders.order_number',
        'orders.customer_id',
        'orders.total',
        'orders.status',
        'orders.payment_status',
        'orders.payment_type',
        'orders.created_at',
        'customers.organization_name',
        'customers.contact_person_name',
      ])
      .orderBy('orders.created_at', 'desc');

    // Apply filters
    if (status && typeof status === 'string') {
      query = query.where('orders.status', '=', status as any);
    }

    if (payment_status && typeof payment_status === 'string') {
      query = query.where('orders.payment_status', '=', payment_status as any);
    }

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    const [orders, { count }] = await Promise.all([
      query.limit(limitNum).offset(offset).execute(),
      db
        .selectFrom('orders')
        .select(({ fn }) => [fn.count<number>('id').as('count')])
        .executeTakeFirst() as Promise<{ count: number }>,
    ]);

    return res.json({
      orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count,
        totalPages: Math.ceil(count / limitNum),
      },
    });
  } catch (error) {
    console.error('List orders error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to list orders' },
    });
  }
}

/**
 * GET /api/admin/orders/:id
 * Get order details with items
 */
export async function getOrderDetails(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const order = await db
      .selectFrom('orders')
      .leftJoin('customers', 'orders.customer_id', 'customers.id')
      .leftJoin('users', 'orders.user_id', 'users.id')
      .where('orders.id', '=', parseInt(id))
      .select([
        'orders.id',
        'orders.order_number',
        'orders.customer_id',
        'orders.user_id',
        'orders.shipping_address',
        'orders.payment_type',
        'orders.payment_status',
        'orders.razorpay_order_id',
        'orders.razorpay_payment_id',
        'orders.subtotal',
        'orders.gst_amount',
        'orders.shipping_charge',
        'orders.total',
        'orders.status',
        'orders.tracking_number',
        'orders.shipped_at',
        'orders.delivered_at',
        'orders.cancelled_at',
        'orders.cancellation_reason',
        'orders.created_at',
        'orders.updated_at',
        'customers.organization_name',
        'customers.contact_person_name',
        'customers.email as customer_email',
        'customers.phone as customer_phone',
        'users.email as user_email',
      ])
      .executeTakeFirst();

    if (!order) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Order not found' },
      });
    }

    const items = await db
      .selectFrom('order_items')
      .where('order_id', '=', parseInt(id))
      .selectAll()
      .execute();

    return res.json({ order, items });
  } catch (error) {
    console.error('Get order details error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch order details' },
    });
  }
}

/**
 * PATCH /api/admin/orders/:id/status
 * Update order status
 */
export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status, tracking_number } = req.body;

    if (!status) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Status is required' },
      });
    }

    // Valid status transitions
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid status' },
      });
    }

    // Get current order
    const currentOrder = await db
      .selectFrom('orders')
      .where('id', '=', parseInt(id))
      .select(['status', 'cancelled_at'])
      .executeTakeFirst();

    if (!currentOrder) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Order not found' },
      });
    }

    // Cannot update cancelled orders
    if (currentOrder.cancelled_at) {
      return res.status(400).json({
        error: { code: 'INVALID_TRANSITION', message: 'Cannot update cancelled order' },
      });
    }

    // Build update object
    const updateData: any = {
      status,
      updated_at: sql`now()`,
    };

    // If shipping, require tracking number
    if (status === 'shipped') {
      if (!tracking_number) {
        return res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Tracking number required for shipped status' },
        });
      }
      updateData.tracking_number = tracking_number;
      updateData.shipped_at = sql`now()`;
    }

    // If delivered, set delivered timestamp
    if (status === 'delivered') {
      updateData.delivered_at = sql`now()`;
    }

    const updatedOrder = await db
      .updateTable('orders')
      .set(updateData)
      .where('id', '=', parseInt(id))
      .returningAll()
      .executeTakeFirst();

    // Auto-generate invoice when order is shipped
    if (status === 'shipped' && currentOrder.status !== 'shipped') {
      try {
        // Check if invoice already exists
        const existingInvoice = await db
          .selectFrom('invoices')
          .select(['id'])
          .where('order_id', '=', parseInt(id))
          .executeTakeFirst();

        if (!existingInvoice) {
          await createInvoice(parseInt(id));
          console.log(`Invoice auto-generated for order ${id}`);
        }
      } catch (invoiceError) {
        console.error('Failed to auto-generate invoice:', invoiceError);
        // Don't fail the status update if invoice generation fails
      }

      // Send shipped email to customer
      sendOrderShippedEmail(parseInt(id), tracking_number).catch((error) =>
        console.error('Failed to send shipped email:', error)
      );
    }

    return res.json({ order: updatedOrder, message: 'Order status updated' });
  } catch (error) {
    console.error('Update order status error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update order status' },
    });
  }
}

/**
 * POST /api/admin/orders/:id/cancel
 * Cancel order
 */
export async function cancelOrder(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // Get current order
    const currentOrder = await db
      .selectFrom('orders')
      .where('id', '=', parseInt(id))
      .select(['status', 'cancelled_at', 'shipped_at'])
      .executeTakeFirst();

    if (!currentOrder) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Order not found' },
      });
    }

    // Cannot cancel if already cancelled
    if (currentOrder.cancelled_at) {
      return res.status(400).json({
        error: { code: 'ALREADY_CANCELLED', message: 'Order already cancelled' },
      });
    }

    // Cannot cancel if already shipped
    if (currentOrder.shipped_at) {
      return res.status(400).json({
        error: { code: 'CANNOT_CANCEL', message: 'Cannot cancel shipped order' },
      });
    }

    // Cancel order and restore stock
    const orderItems = await db
      .selectFrom('order_items')
      .where('order_id', '=', parseInt(id))
      .select(['product_id', 'quantity'])
      .execute();

    // Restore stock quantities
    for (const item of orderItems) {
      await db
        .updateTable('products')
        .set({
          stock_quantity: sql`stock_quantity + ${item.quantity}`,
          updated_at: sql`now()`,
        })
        .where('id', '=', item.product_id)
        .execute();
    }

    // Update order
    const cancelledOrder = await db
      .updateTable('orders')
      .set({
        status: 'cancelled',
        cancelled_at: sql`now()`,
        cancellation_reason: reason || 'Cancelled by admin',
        updated_at: sql`now()`,
      })
      .where('id', '=', parseInt(id))
      .returningAll()
      .executeTakeFirst();

    return res.json({ order: cancelledOrder, message: 'Order cancelled and stock restored' });
  } catch (error) {
    console.error('Cancel order error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to cancel order' },
    });
  }
}

/**
 * GET /api/admin/orders/credit-review
 * List orders pending credit review
 */
export async function getCreditReviewOrders(req: Request, res: Response) {
  try {
    const orders = await db
      .selectFrom('orders')
      .leftJoin('customers', 'orders.customer_id', 'customers.id')
      .where('orders.status', '=', 'pending_credit_review')
      .select([
        'orders.id',
        'orders.order_number',
        'orders.customer_id',
        'orders.total',
        'orders.status',
        'orders.payment_type',
        'orders.created_at',
        'customers.organization_name',
        'customers.contact_person_name',
        'customers.email',
        'customers.credit_limit',
      ])
      .orderBy('orders.created_at', 'asc')
      .execute();

    // Calculate available credit and over-limit amount for each
    const ordersWithCredit = await Promise.all(
      orders.map(async (order) => {
        const outstandingResult = await db
          .selectFrom('invoices')
          .select(db.fn.sum<number>('invoices.total').as('outstanding'))
          .where('customer_id', '=', order.customer_id)
          .where('payment_status', '=', 'unpaid')
          .executeTakeFirst();

        const outstanding = Number(outstandingResult?.outstanding || 0);
        const creditLimit = Number(order.credit_limit || 0);
        const availableCredit = creditLimit - outstanding;
        const overLimitAmount = Number(order.total) - availableCredit;

        return {
          ...order,
          available_credit: availableCredit,
          over_limit_amount: overLimitAmount,
        };
      })
    );

    return res.json({
      orders: ordersWithCredit,
      count: ordersWithCredit.length,
    });
  } catch (error) {
    console.error('Get credit review orders error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get credit review orders' },
    });
  }
}

/**
 * POST /api/admin/orders/:id/approve-credit
 * Approve or reject over-limit credit order
 */
export async function approveCreditOrder(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const validation = approveCreditSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const { approved, rejection_reason } = validation.data;

    // Get order
    const order = await db
      .selectFrom('orders')
      .where('id', '=', parseInt(id))
      .select(['status', 'customer_id'])
      .executeTakeFirst();

    if (!order) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Order not found' },
      });
    }

    if (order.status !== 'pending_credit_review') {
      return res.status(400).json({
        error: { code: 'INVALID_STATUS', message: 'Order is not pending credit review' },
      });
    }

    if (approved) {
      // Approve: change status to confirmed and reduce stock
      const orderItems = await db
        .selectFrom('order_items')
        .where('order_id', '=', parseInt(id))
        .select(['product_id', 'quantity'])
        .execute();

      // Reduce stock quantities
      for (const item of orderItems) {
        await db
          .updateTable('products')
          .set({
            stock_quantity: sql`stock_quantity - ${item.quantity}`,
            updated_at: sql`now()`,
          })
          .where('id', '=', item.product_id)
          .execute();
      }

      const updatedOrder = await db
        .updateTable('orders')
        .set({
          status: 'confirmed',
          updated_at: sql`now()`,
        })
        .where('id', '=', parseInt(id))
        .returningAll()
        .executeTakeFirst();

      return res.json({
        order: updatedOrder,
        message: 'Credit approved and order confirmed',
      });
    } else {
      // Reject: cancel order
      const updatedOrder = await db
        .updateTable('orders')
        .set({
          status: 'cancelled',
          cancelled_at: sql`now()`,
          cancellation_reason: rejection_reason || 'Credit limit exceeded - order rejected by admin',
          updated_at: sql`now()`,
        })
        .where('id', '=', parseInt(id))
        .returningAll()
        .executeTakeFirst();

      return res.json({
        order: updatedOrder,
        message: 'Order rejected and cancelled',
      });
    }
  } catch (error) {
    console.error('Approve credit order error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to approve credit order' },
    });
  }
}

/**
 * POST /api/admin/orders/:id/confirm-bank-transfer
 * Confirm bank transfer payment
 */
export async function confirmBankTransfer(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Get order
    const order = await db
      .selectFrom('orders')
      .selectAll()
      .where('id', '=', parseInt(id))
      .where('payment_type', '=', 'bank_transfer')
      .where('status', '=', 'pending')
      .executeTakeFirst();

    if (!order) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Bank transfer order not found or already confirmed' },
      });
    }

    // Start transaction to update order and reduce stock
    await db.transaction().execute(async (trx) => {
      // Update order status
      await trx
        .updateTable('orders')
        .set({
          status: 'confirmed',
          payment_status: 'paid',
          updated_at: sql`now()`,
        })
        .where('id', '=', parseInt(id))
        .execute();

      // Reduce stock for all items
      const items = await trx
        .selectFrom('order_items')
        .selectAll()
        .where('order_id', '=', parseInt(id))
        .execute();

      for (const item of items) {
        await trx
          .updateTable('products')
          .set({
            stock_quantity: sql`stock_quantity - ${item.quantity}`,
            updated_at: sql`now()`,
          })
          .where('id', '=', item.product_id)
          .execute();
      }
    });

    res.json({
      message: 'Bank transfer payment confirmed successfully',
    });
  } catch (error) {
    console.error('Confirm bank transfer error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to confirm bank transfer' },
    });
  }
}

// Helper function for sending shipped email
async function sendOrderShippedEmail(orderId: number, trackingNumber: string) {
  try {
    // Get order and customer details
    const order = await db
      .selectFrom('orders')
      .innerJoin('users', 'orders.user_id', 'users.id')
      .leftJoin('customers', 'users.customer_id', 'customers.id')
      .where('orders.id', '=', orderId)
      .select([
        'orders.order_number',
        'users.email',
        'customers.contact_person_name',
      ])
      .executeTakeFirst();

    if (!order || !order.email) {
      return;
    }

    await emailService.sendOrderShipped({
      to: order.email,
      customerName: order.contact_person_name || 'Customer',
      orderNumber: order.order_number,
      trackingNumber,
    });
  } catch (error) {
    console.error('Failed to send order shipped email:', error);
  }
}
