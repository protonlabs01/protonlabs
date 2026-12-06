import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { db } from '../db/connection.js';
import { sql } from 'kysely';
import { calculateCartTotals } from '../utils/gst.js';
import { emailService } from '../services/email.service.js';

// Initialize Razorpay (only if credentials are configured)
const razorpay = process.env.NODE_ENV === 'test' || !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET
  ? null
  : new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

if (!razorpay && process.env.NODE_ENV !== 'test') {
  console.warn('Razorpay credentials not configured. Online payments will not work.');
}

/**
 * POST /api/orders
 * Create order from cart with Razorpay payment or credit
 */
export async function createOrder(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const { shipping_address, payment_type = 'razorpay', bank_transfer_proof_url } = req.body;

    if (!shipping_address) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Shipping address is required' },
      });
    }

    if (!['razorpay', 'credit', 'bank_transfer'].includes(payment_type)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid payment type' },
      });
    }

    // Validate bank transfer has proof URL
    if (payment_type === 'bank_transfer' && !bank_transfer_proof_url) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Payment proof is required for bank transfer' },
      });
    }

    // Get user and customer info
    const user = await db
      .selectFrom('users')
      .leftJoin('customers', 'users.customer_id', 'customers.id')
      .where('users.id', '=', userId)
      .select([
        'users.customer_id',
        'customers.billing_address',
        'customers.has_credit',
        'customers.credit_limit',
      ])
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'Customer not found' },
      });
    }

    // Validate credit payment option
    if (payment_type === 'credit' && !user.has_credit) {
      return res.status(400).json({
        error: { code: 'CREDIT_NOT_AVAILABLE', message: 'Credit account not approved' },
      });
    }

    const customerState = (user.billing_address as any).state;

    // Get cart items
    const cartItems = await db
      .selectFrom('cart_items')
      .innerJoin('products', 'cart_items.product_id', 'products.id')
      .where('cart_items.user_id', '=', userId)
      .where('products.is_active', '=', true)
      .select([
        'cart_items.id as cart_item_id',
        'cart_items.product_id',
        'cart_items.quantity',
        'products.sku',
        'products.name',
        'products.base_price',
        'products.gst_rate',
        'products.hsn_code',
        'products.pack_size',
        'products.stock_quantity',
      ])
      .execute();

    if (cartItems.length === 0) {
      return res.status(400).json({
        error: { code: 'EMPTY_CART', message: 'Cart is empty' },
      });
    }

    // Check stock availability
    for (const item of cartItems) {
      if (item.quantity > item.stock_quantity) {
        return res.status(400).json({
          error: {
            code: 'INSUFFICIENT_STOCK',
            message: `Insufficient stock for ${item.name}. Only ${item.stock_quantity} available.`,
          },
        });
      }
    }

    // Calculate totals
    const totals = calculateCartTotals(
      cartItems.map((item) => ({
        quantity: item.quantity,
        basePrice: Number(item.base_price),
        gstRate: Number(item.gst_rate),
      })),
      customerState
    );

    // For credit orders, check available credit
    let orderStatus = payment_type === 'credit' ? 'confirmed' : 'pending';
    let isOverLimit = false;
    let availableCredit = 0;

    if (payment_type === 'credit') {
      // Calculate outstanding balance
      const outstandingResult = await db
        .selectFrom('invoices')
        .select(db.fn.sum<number>('invoices.total').as('outstanding'))
        .where('customer_id', '=', user.customer_id)
        .where('payment_status', '=', 'unpaid')
        .executeTakeFirst();

      const outstandingBalance = Number(outstandingResult?.outstanding || 0);
      const creditLimit = Number(user.credit_limit || 0);
      availableCredit = creditLimit - outstandingBalance;

      // If order exceeds available credit, mark for review instead of blocking
      if (totals.total > availableCredit) {
        orderStatus = 'pending_credit_review';
        isOverLimit = true;
      }
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create Razorpay order only for razorpay payment
    let razorpayOrderId = null;
    if (payment_type === 'razorpay') {
      if (!razorpay) {
        throw new Error('Razorpay not configured');
      }
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totals.total * 100), // Amount in paise
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          customer_id: user.customer_id.toString(),
          user_id: userId.toString(),
        },
      });
      razorpayOrderId = razorpayOrder.id;
    }

    // Create order in database
    const order = await db
      .insertInto('orders')
      .values({
        order_number: orderNumber,
        customer_id: user.customer_id,
        user_id: userId,
        shipping_address,
        payment_type,
        payment_status: payment_type === 'credit' ? 'pending' : 'pending',
        razorpay_order_id: razorpayOrderId,
        bank_transfer_proof_url: payment_type === 'bank_transfer' ? bank_transfer_proof_url : null,
        subtotal: totals.subtotal,
        gst_amount: totals.gst.total,
        shipping_charge: totals.shipping,
        total: totals.total,
        status: orderStatus,
      })
      .returningAll()
      .executeTakeFirst();

    // Create order items
    for (const item of cartItems) {
      const itemTotal = item.quantity * Number(item.base_price);
      const itemGst = (itemTotal * Number(item.gst_rate)) / 100;

      await db
        .insertInto('order_items')
        .values({
          order_id: order!.id,
          product_id: item.product_id,
          product_name: item.name,
          sku: item.sku,
          hsn_code: item.hsn_code,
          pack_size: item.pack_size,
          quantity: item.quantity,
          unit_price: Number(item.base_price),
          gst_rate: Number(item.gst_rate),
          line_total: itemTotal + itemGst,
        })
        .execute();
    }

    // For credit orders, handle based on over-limit status
    if (payment_type === 'credit') {
      // Create invoice for credit orders to track outstanding balance
      const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const invoiceDate = new Date().toISOString().split('T')[0];
      const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 30 days from now

      await db
        .insertInto('invoices')
        .values({
          invoice_number: invoiceNumber,
          order_id: order!.id,
          customer_id: user.customer_id,
          invoice_date: invoiceDate,
          due_date: dueDate,
          subtotal: totals.subtotal,
          cgst_amount: totals.gst.cgst,
          sgst_amount: totals.gst.sgst,
          igst_amount: totals.gst.igst,
          total: totals.total,
          payment_status: 'unpaid',
        })
        .execute();

      // Only reduce stock and clear cart if NOT over-limit
      if (!isOverLimit) {
        // Reduce stock quantities
        for (const item of cartItems) {
          await db
            .updateTable('products')
            .set({
              stock_quantity: sql`stock_quantity - ${item.quantity}`,
              updated_at: sql`now()`,
            })
            .where('id', '=', item.product_id)
            .execute();
        }

        // Clear cart
        await db
          .deleteFrom('cart_items')
          .where('user_id', '=', userId)
          .execute();

        // Send emails asynchronously (don't await)
        Promise.all([
          sendOrderConfirmationEmail(order!.id, userId, cartItems, totals, orderNumber, payment_type),
          sendNewOrderAdminEmail(order!.id, orderNumber, user.customer_id, totals.total, payment_type, cartItems.length),
        ]).catch((error) => console.error('Failed to send emails:', error));

        return res.status(201).json({
          order_id: order!.id,
          order_number: orderNumber,
          payment_type: 'credit',
          total: totals.total,
          status: 'confirmed',
          message: 'Order placed successfully on credit',
        });
      } else {
        // Over-limit order - pending review
        // Clear cart but don't reduce stock yet
        await db
          .deleteFrom('cart_items')
          .where('user_id', '=', userId)
          .execute();

        // Send credit review notification to admin asynchronously
        sendCreditReviewAdminEmail(orderNumber, user.customer_id, totals.total, availableCredit).catch((error) =>
          console.error('Failed to send credit review email:', error)
        );

        return res.status(201).json({
          order_id: order!.id,
          order_number: orderNumber,
          payment_type: 'credit',
          total: totals.total,
          status: 'pending_credit_review',
          available_credit: availableCredit,
          over_limit_amount: totals.total - availableCredit,
          message: 'Order placed but requires credit approval. Your order exceeds available credit and is pending admin review.',
        });
      }
    }

    // For bank transfer orders
    if (payment_type === 'bank_transfer') {
      // Clear cart
      await db
        .deleteFrom('cart_items')
        .where('user_id', '=', userId)
        .execute();

      // Send emails asynchronously
      Promise.all([
        sendOrderConfirmationEmail(order!.id, userId, cartItems, totals, orderNumber, payment_type),
        sendNewOrderAdminEmail(order!.id, orderNumber, user.customer_id, totals.total, payment_type, cartItems.length),
      ]).catch((error) => console.error('Failed to send emails:', error));

      return res.status(201).json({
        order_id: order!.id,
        order_number: orderNumber,
        payment_type: 'bank_transfer',
        total: totals.total,
        status: 'pending',
        message: 'Order placed successfully. Payment verification is pending.',
      });
    }

    // For Razorpay orders
    return res.status(201).json({
      order_id: order!.id,
      order_number: orderNumber,
      razorpay_order_id: razorpayOrderId,
      amount: totals.total,
      currency: 'INR',
    });
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create order' },
    });
  }
}

/**
 * POST /api/orders/verify-payment
 * Verify Razorpay payment signature and confirm order
 */
export async function verifyPayment(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !order_id) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Missing payment details' },
      });
    }

    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      // Update order as failed
      await db
        .updateTable('orders')
        .set({
          payment_status: 'failed',
          status: 'cancelled',
          updated_at: sql`now()`,
        })
        .where('id', '=', order_id)
        .execute();

      return res.status(400).json({
        error: { code: 'PAYMENT_VERIFICATION_FAILED', message: 'Payment verification failed' },
      });
    }

    // Update order
    const order = await db
      .updateTable('orders')
      .set({
        razorpay_payment_id,
        payment_status: 'paid',
        status: 'confirmed',
        updated_at: sql`now()`,
      })
      .where('id', '=', order_id)
      .where('user_id', '=', userId)
      .returningAll()
      .executeTakeFirst();

    if (!order) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Order not found' },
      });
    }

    // Get order items to reduce stock
    const orderItems = await db
      .selectFrom('order_items')
      .where('order_id', '=', order_id)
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

    // Clear cart
    await db.deleteFrom('cart_items').where('user_id', '=', userId).execute();

    // Send emails asynchronously
    const orderItemsWithDetails = await db
      .selectFrom('order_items')
      .innerJoin('products', 'order_items.product_id', 'products.id')
      .where('order_items.order_id', '=', order_id)
      .select([
        'order_items.quantity',
        'order_items.unit_price',
        'products.name',
        'products.base_price',
        'products.gst_rate',
      ])
      .execute();

    const totals = {
      subtotal: Number(order.subtotal),
      gst: { total: Number(order.gst_amount) },
      shipping: Number(order.shipping_charge),
      total: Number(order.total),
    };

    Promise.all([
      sendOrderConfirmationEmail(
        order_id,
        userId,
        orderItemsWithDetails,
        totals,
        order.order_number,
        order.payment_type
      ),
      sendNewOrderAdminEmail(
        order_id,
        order.order_number,
        order.customer_id,
        Number(order.total),
        order.payment_type,
        orderItemsWithDetails.length
      ),
    ]).catch((error) => console.error('Failed to send emails:', error));

    return res.json({
      success: true,
      order_number: order.order_number,
      message: 'Payment successful. Order confirmed.',
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to verify payment' },
    });
  }
}

/**
 * GET /api/orders
 * Get customer's orders
 */
export async function getOrders(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const orders = await db
      .selectFrom('orders')
      .where('user_id', '=', userId)
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute();

    return res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch orders' },
    });
  }
}

/**
 * GET /api/orders/:id
 * Get order details with items
 */
export async function getOrderDetails(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const { id } = req.params;

    const order = await db
      .selectFrom('orders')
      .where('id', '=', parseInt(id))
      .where('user_id', '=', userId)
      .selectAll()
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
 * POST /api/orders/:id/reorder
 * Add all items from a past order to cart
 */
export async function reorderFromOrder(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const orderId = parseInt(req.params.id);
    if (isNaN(orderId)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid order ID' },
      });
    }

    // Verify order belongs to this user
    const order = await db
      .selectFrom('orders')
      .where('id', '=', orderId)
      .where('user_id', '=', userId)
      .select(['id', 'order_number'])
      .executeTakeFirst();

    if (!order) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Order not found' },
      });
    }

    // Get order items
    const orderItems = await db
      .selectFrom('order_items')
      .where('order_id', '=', orderId)
      .select(['product_id', 'quantity'])
      .execute();

    if (orderItems.length === 0) {
      return res.status(400).json({
        error: { code: 'INVALID_OPERATION', message: 'Order has no items' },
      });
    }

    // Verify products still exist and are active
    const productIds = orderItems.map((item) => item.product_id);
    const products = await db
      .selectFrom('products')
      .where('id', 'in', productIds)
      .where('is_active', '=', true)
      .select(['id', 'name', 'stock_quantity'])
      .execute();

    const availableProductIds = new Set(products.map((p) => p.id));
    const unavailableProducts: string[] = [];

    // Add items to cart (or update if already exists)
    let addedCount = 0;
    let skippedCount = 0;

    await db.transaction().execute(async (trx) => {
      for (const item of orderItems) {
        // Check if product is still available
        if (!availableProductIds.has(item.product_id)) {
          const product = await trx
            .selectFrom('products')
            .where('id', '=', item.product_id)
            .select(['name'])
            .executeTakeFirst();
          unavailableProducts.push(product?.name || `Product ${item.product_id}`);
          skippedCount++;
          continue;
        }

        // Check if already in cart
        const existingCartItem = await trx
          .selectFrom('cart_items')
          .where('user_id', '=', userId)
          .where('product_id', '=', item.product_id)
          .select(['id', 'quantity'])
          .executeTakeFirst();

        if (existingCartItem) {
          // Update quantity
          await trx
            .updateTable('cart_items')
            .set({
              quantity: existingCartItem.quantity + item.quantity,
              updated_at: sql`now()`,
            })
            .where('id', '=', existingCartItem.id)
            .execute();
        } else {
          // Insert new cart item
          await trx
            .insertInto('cart_items')
            .values({
              user_id: userId,
              product_id: item.product_id,
              quantity: item.quantity,
            })
            .execute();
        }

        addedCount++;
      }
    });

    res.json({
      message: 'Items added to cart',
      added_count: addedCount,
      skipped_count: skippedCount,
      unavailable_products: unavailableProducts,
    });
  } catch (error) {
    console.error('Reorder error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to reorder' },
    });
  }
}

// Helper functions for sending emails
async function sendOrderConfirmationEmail(
  orderId: number,
  userId: number,
  cartItems: any[],
  totals: any,
  orderNumber: string,
  paymentType: string
) {
  try {
    // Get user email and customer name
    const user = await db
      .selectFrom('users')
      .leftJoin('customers', 'users.customer_id', 'customers.id')
      .where('users.id', '=', userId)
      .select(['users.email', 'customers.contact_person_name'])
      .executeTakeFirst();

    if (!user || !user.email) {
      return;
    }

    const orderDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    await emailService.sendOrderConfirmation({
      to: user.email,
      customerName: user.contact_person_name || 'Customer',
      orderNumber,
      orderDate,
      items: cartItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: Number(item.base_price || item.unit_price),
      })),
      subtotal: totals.subtotal,
      gstAmount: totals.gst.total,
      shippingCharge: totals.shipping,
      total: totals.total,
      paymentType,
    });
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
  }
}

async function sendNewOrderAdminEmail(
  orderId: number,
  orderNumber: string,
  customerId: number,
  total: number,
  paymentType: string,
  itemCount: number
) {
  try {
    // Get customer name
    const customer = await db
      .selectFrom('customers')
      .where('id', '=', customerId)
      .select(['organization_name'])
      .executeTakeFirst();

    await emailService.sendNewOrderNotification({
      orderNumber,
      customerName: customer?.organization_name || 'Unknown',
      total,
      paymentType,
      itemCount,
    });
  } catch (error) {
    console.error('Failed to send new order admin email:', error);
  }
}

async function sendCreditReviewAdminEmail(
  orderNumber: string,
  customerId: number,
  orderTotal: number,
  availableCredit: number
) {
  try {
    // Get customer name
    const customer = await db
      .selectFrom('customers')
      .where('id', '=', customerId)
      .select(['organization_name'])
      .executeTakeFirst();

    await emailService.sendCreditReviewNotification({
      orderNumber,
      customerName: customer?.organization_name || 'Unknown',
      orderTotal,
      availableCredit,
      overLimitAmount: orderTotal - availableCredit,
    });
  } catch (error) {
    console.error('Failed to send credit review admin email:', error);
  }
}
