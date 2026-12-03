import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { sql } from 'kysely';

/**
 * GET /api/admin/analytics/sales
 * Sales report with date range and grouping
 */
export async function getSalesReport(req: Request, res: Response) {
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

    const { start_date, end_date, group_by = 'day', category_id, customer_id } = req.query;

    // Build base query for orders in date range
    let query = db
      .selectFrom('orders')
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered']);

    if (start_date && typeof start_date === 'string') {
      query = query.where('orders.created_at', '>=', start_date);
    }

    if (end_date && typeof end_date === 'string') {
      query = query.where('orders.created_at', '<=', end_date + ' 23:59:59');
    }

    if (customer_id && typeof customer_id === 'string') {
      query = query.where('orders.customer_id', '=', parseInt(customer_id));
    }

    // If filtering by category, need to join through order_items and products
    if (category_id && typeof category_id === 'string') {
      query = query
        .innerJoin('order_items', 'orders.id', 'order_items.order_id')
        .innerJoin('products', 'order_items.product_id', 'products.id')
        .where('products.category_id', '=', parseInt(category_id));
    }

    // Calculate overall metrics
    const overallMetrics = await query
      .select([
        db.fn.count<number>('orders.id').as('order_count'),
        db.fn.sum<number>('orders.total').as('total_revenue'),
        db.fn.avg<number>('orders.total').as('average_order_value'),
      ])
      .executeTakeFirst();

    // Calculate grouped metrics based on group_by parameter
    let groupedQuery = db
      .selectFrom('orders')
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered']);

    if (start_date && typeof start_date === 'string') {
      groupedQuery = groupedQuery.where('orders.created_at', '>=', start_date);
    }

    if (end_date && typeof end_date === 'string') {
      groupedQuery = groupedQuery.where('orders.created_at', '<=', end_date + ' 23:59:59');
    }

    if (customer_id && typeof customer_id === 'string') {
      groupedQuery = groupedQuery.where('orders.customer_id', '=', parseInt(customer_id));
    }

    if (category_id && typeof category_id === 'string') {
      groupedQuery = groupedQuery
        .innerJoin('order_items', 'orders.id', 'order_items.order_id')
        .innerJoin('products', 'order_items.product_id', 'products.id')
        .where('products.category_id', '=', parseInt(category_id));
    }

    let timeSeriesData;
    if (group_by === 'day') {
      timeSeriesData = await groupedQuery
        .select([
          sql<string>`DATE(orders.created_at)`.as('period'),
          db.fn.count<number>('orders.id').as('order_count'),
          db.fn.sum<number>('orders.total').as('revenue'),
        ])
        .groupBy(sql`DATE(orders.created_at)`)
        .orderBy(sql`DATE(orders.created_at)`, 'asc')
        .execute();
    } else if (group_by === 'week') {
      timeSeriesData = await groupedQuery
        .select([
          sql<string>`DATE_TRUNC('week', orders.created_at)`.as('period'),
          db.fn.count<number>('orders.id').as('order_count'),
          db.fn.sum<number>('orders.total').as('revenue'),
        ])
        .groupBy(sql`DATE_TRUNC('week', orders.created_at)`)
        .orderBy(sql`DATE_TRUNC('week', orders.created_at)`, 'asc')
        .execute();
    } else if (group_by === 'month') {
      timeSeriesData = await groupedQuery
        .select([
          sql<string>`DATE_TRUNC('month', orders.created_at)`.as('period'),
          db.fn.count<number>('orders.id').as('order_count'),
          db.fn.sum<number>('orders.total').as('revenue'),
        ])
        .groupBy(sql`DATE_TRUNC('month', orders.created_at)`)
        .orderBy(sql`DATE_TRUNC('month', orders.created_at)`, 'asc')
        .execute();
    } else {
      timeSeriesData = [];
    }

    return res.json({
      summary: {
        total_revenue: Number(overallMetrics?.total_revenue || 0),
        order_count: Number(overallMetrics?.order_count || 0),
        average_order_value: Number(overallMetrics?.average_order_value || 0),
      },
      time_series: timeSeriesData.map((row) => ({
        period: row.period,
        order_count: Number(row.order_count),
        revenue: Number(row.revenue),
      })),
    });
  } catch (error: any) {
    console.error('Get sales report error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get sales report' },
    });
  }
}

/**
 * GET /api/admin/analytics/top-products
 * Top products by revenue and quantity
 */
export async function getTopProducts(req: Request, res: Response) {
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

    const { start_date, end_date, limit = '10' } = req.query;
    const limitNum = parseInt(limit as string);

    // Build base query
    let baseQuery = db
      .selectFrom('order_items')
      .innerJoin('orders', 'order_items.order_id', 'orders.id')
      .innerJoin('products', 'order_items.product_id', 'products.id')
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered']);

    if (start_date && typeof start_date === 'string') {
      baseQuery = baseQuery.where('orders.created_at', '>=', start_date);
    }

    if (end_date && typeof end_date === 'string') {
      baseQuery = baseQuery.where('orders.created_at', '<=', end_date + ' 23:59:59');
    }

    // Top products by revenue
    const byRevenue = await baseQuery
      .select([
        'products.id',
        'products.name',
        'products.sku',
        db.fn.sum<number>('order_items.line_total').as('total_revenue'),
        db.fn.sum<number>('order_items.quantity').as('units_sold'),
      ])
      .groupBy(['products.id', 'products.name', 'products.sku'])
      .orderBy(sql`SUM(order_items.line_total)`, 'desc')
      .limit(limitNum)
      .execute();

    // Top products by quantity
    const byQuantity = await baseQuery
      .select([
        'products.id',
        'products.name',
        'products.sku',
        db.fn.sum<number>('order_items.quantity').as('units_sold'),
        db.fn.sum<number>('order_items.line_total').as('total_revenue'),
      ])
      .groupBy(['products.id', 'products.name', 'products.sku'])
      .orderBy(sql`SUM(order_items.quantity)`, 'desc')
      .limit(limitNum)
      .execute();

    return res.json({
      by_revenue: byRevenue.map((row) => ({
        product_id: row.id,
        product_name: row.name,
        sku: row.sku,
        total_revenue: Number(row.total_revenue),
        units_sold: Number(row.units_sold),
      })),
      by_quantity: byQuantity.map((row) => ({
        product_id: row.id,
        product_name: row.name,
        sku: row.sku,
        units_sold: Number(row.units_sold),
        total_revenue: Number(row.total_revenue),
      })),
    });
  } catch (error: any) {
    console.error('Get top products error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get top products' },
    });
  }
}

/**
 * GET /api/admin/analytics/top-customers
 * Top customers by total spend
 */
export async function getTopCustomers(req: Request, res: Response) {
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

    const { start_date, end_date, limit = '10' } = req.query;
    const limitNum = parseInt(limit as string);

    let query = db
      .selectFrom('orders')
      .innerJoin('customers', 'orders.customer_id', 'customers.id')
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered']);

    if (start_date && typeof start_date === 'string') {
      query = query.where('orders.created_at', '>=', start_date);
    }

    if (end_date && typeof end_date === 'string') {
      query = query.where('orders.created_at', '<=', end_date + ' 23:59:59');
    }

    const topCustomers = await query
      .select([
        'customers.id',
        'customers.organization_name',
        'customers.email',
        db.fn.count<number>('orders.id').as('order_count'),
        db.fn.sum<number>('orders.total').as('total_spend'),
      ])
      .groupBy(['customers.id', 'customers.organization_name', 'customers.email'])
      .orderBy(sql`SUM(orders.total)`, 'desc')
      .limit(limitNum)
      .execute();

    return res.json({
      top_customers: topCustomers.map((row) => ({
        customer_id: row.id,
        organization_name: row.organization_name,
        email: row.email,
        order_count: Number(row.order_count),
        total_spend: Number(row.total_spend),
      })),
    });
  } catch (error: any) {
    console.error('Get top customers error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get top customers' },
    });
  }
}

/**
 * GET /api/admin/customers/:id/analytics
 * Detailed customer analytics
 */
export async function getCustomerAnalytics(req: Request, res: Response) {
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

    const customerId = parseInt(req.params.id);

    // Get customer info
    const customer = await db
      .selectFrom('customers')
      .where('id', '=', customerId)
      .select([
        'id',
        'organization_name',
        'email',
        'has_credit',
        'credit_limit',
        'payment_terms',
      ])
      .executeTakeFirst();

    if (!customer) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Customer not found' },
      });
    }

    // Calculate outstanding balance
    const outstandingResult = await db
      .selectFrom('invoices')
      .select(db.fn.sum<number>('total').as('outstanding'))
      .where('customer_id', '=', customerId)
      .where('payment_status', '=', 'unpaid')
      .executeTakeFirst();

    const outstanding = Number(outstandingResult?.outstanding || 0);
    const creditLimit = Number(customer.credit_limit || 0);
    const creditUtilization = creditLimit > 0 ? (outstanding / creditLimit) * 100 : 0;

    // Payment history (on-time vs overdue)
    const invoices = await db
      .selectFrom('invoices')
      .leftJoin('payments', 'invoices.id', 'payments.invoice_id')
      .where('invoices.customer_id', '=', customerId)
      .where('invoices.payment_status', '=', 'paid')
      .select([
        'invoices.due_date',
        'invoices.paid_at',
      ])
      .execute();

    let onTimeCount = 0;
    let overdueCount = 0;

    invoices.forEach((inv) => {
      if (inv.paid_at) {
        const paidDate = new Date(inv.paid_at);
        const dueDate = new Date(inv.due_date);
        if (paidDate <= dueDate) {
          onTimeCount++;
        } else {
          overdueCount++;
        }
      }
    });

    // Total spend (MTD, YTD, Lifetime)
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const spendQuery = db
      .selectFrom('orders')
      .where('customer_id', '=', customerId)
      .where('status', 'in', ['confirmed', 'processing', 'shipped', 'delivered']);

    const [mtdSpend, ytdSpend, lifetimeSpend] = await Promise.all([
      spendQuery
        .where('created_at', '>=', monthStart.toISOString())
        .select(db.fn.sum<number>('total').as('spend'))
        .executeTakeFirst(),
      spendQuery
        .where('created_at', '>=', yearStart.toISOString())
        .select(db.fn.sum<number>('total').as('spend'))
        .executeTakeFirst(),
      spendQuery
        .select(db.fn.sum<number>('total').as('spend'))
        .executeTakeFirst(),
    ]);

    // Order frequency
    const orderFrequency = await db
      .selectFrom('orders')
      .where('customer_id', '=', customerId)
      .where('status', 'in', ['confirmed', 'processing', 'shipped', 'delivered'])
      .select([
        db.fn.count<number>('id').as('total_orders'),
        sql<string>`MIN(created_at)`.as('first_order'),
        sql<string>`MAX(created_at)`.as('last_order'),
      ])
      .executeTakeFirst();

    // Top 5 products
    const topProducts = await db
      .selectFrom('order_items')
      .innerJoin('orders', 'order_items.order_id', 'orders.id')
      .innerJoin('products', 'order_items.product_id', 'products.id')
      .where('orders.customer_id', '=', customerId)
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered'])
      .select([
        'products.id',
        'products.name',
        'products.sku',
        db.fn.sum<number>('order_items.quantity').as('total_quantity'),
        db.fn.sum<number>('order_items.line_total').as('total_revenue'),
      ])
      .groupBy(['products.id', 'products.name', 'products.sku'])
      .orderBy(sql`SUM(order_items.line_total)`, 'desc')
      .limit(5)
      .execute();

    return res.json({
      customer: {
        id: customer.id,
        organization_name: customer.organization_name,
        email: customer.email,
        has_credit: customer.has_credit,
        credit_limit: creditLimit,
        payment_terms: customer.payment_terms,
      },
      credit: {
        outstanding_balance: outstanding,
        credit_limit: creditLimit,
        credit_utilization_percent: Math.round(creditUtilization * 100) / 100,
        available_credit: Math.max(0, creditLimit - outstanding),
      },
      payment_history: {
        on_time_count: onTimeCount,
        overdue_count: overdueCount,
        total_paid_invoices: onTimeCount + overdueCount,
        on_time_percentage: onTimeCount + overdueCount > 0
          ? Math.round((onTimeCount / (onTimeCount + overdueCount)) * 100 * 100) / 100
          : 0,
      },
      spend: {
        month_to_date: Number(mtdSpend?.spend || 0),
        year_to_date: Number(ytdSpend?.spend || 0),
        lifetime: Number(lifetimeSpend?.spend || 0),
      },
      order_frequency: {
        total_orders: Number(orderFrequency?.total_orders || 0),
        first_order_date: orderFrequency?.first_order || null,
        last_order_date: orderFrequency?.last_order || null,
      },
      top_products: topProducts.map((p) => ({
        product_id: p.id,
        product_name: p.name,
        sku: p.sku,
        total_quantity: Number(p.total_quantity),
        total_revenue: Number(p.total_revenue),
      })),
    });
  } catch (error: any) {
    console.error('Get customer analytics error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get customer analytics' },
    });
  }
}

/**
 * GET /api/admin/analytics/credit-risk
 * Credit risk dashboard
 */
export async function getCreditRiskDashboard(req: Request, res: Response) {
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

    const { sort_by = 'outstanding', order = 'desc' } = req.query;

    // Get all customers with credit
    const customers = await db
      .selectFrom('customers')
      .where('has_credit', '=', true)
      .select([
        'id',
        'organization_name',
        'email',
        'credit_limit',
        'payment_terms',
      ])
      .execute();

    // Calculate risk metrics for each customer
    const riskData = await Promise.all(
      customers.map(async (customer) => {
        // Outstanding balance
        const outstandingResult = await db
          .selectFrom('invoices')
          .select(db.fn.sum<number>('total').as('outstanding'))
          .where('customer_id', '=', customer.id)
          .where('payment_status', '=', 'unpaid')
          .executeTakeFirst();

        const outstanding = Number(outstandingResult?.outstanding || 0);
        const creditLimit = Number(customer.credit_limit || 0);
        const utilization = creditLimit > 0 ? (outstanding / creditLimit) * 100 : 0;

        // Count overdue invoices
        const today = new Date().toISOString().split('T')[0];
        const overdueResult = await db
          .selectFrom('invoices')
          .select(db.fn.count<number>('id').as('count'))
          .where('customer_id', '=', customer.id)
          .where('payment_status', '=', 'unpaid')
          .where('due_date', '<', today)
          .executeTakeFirst();

        const overdueCount = Number(overdueResult?.count || 0);

        // Days since last order
        const lastOrderResult = await db
          .selectFrom('orders')
          .select(sql<string>`MAX(created_at)`.as('last_order'))
          .where('customer_id', '=', customer.id)
          .executeTakeFirst();

        let daysSinceLastOrder = null;
        if (lastOrderResult?.last_order) {
          const lastOrder = new Date(lastOrderResult.last_order);
          const now = new Date();
          daysSinceLastOrder = Math.floor((now.getTime() - lastOrder.getTime()) / (1000 * 60 * 60 * 24));
        }

        return {
          customer_id: customer.id,
          organization_name: customer.organization_name,
          email: customer.email,
          credit_limit: creditLimit,
          outstanding_balance: outstanding,
          credit_utilization_percent: Math.round(utilization * 100) / 100,
          available_credit: Math.max(0, creditLimit - outstanding),
          overdue_invoice_count: overdueCount,
          days_since_last_order: daysSinceLastOrder,
          risk_level: overdueCount > 0 ? 'high' : utilization > 80 ? 'medium' : 'low',
        };
      })
    );

    // Sort based on query parameters
    const sortedData = riskData.sort((a, b) => {
      let aValue, bValue;

      switch (sort_by) {
        case 'outstanding':
          aValue = a.outstanding_balance;
          bValue = b.outstanding_balance;
          break;
        case 'utilization':
          aValue = a.credit_utilization_percent;
          bValue = b.credit_utilization_percent;
          break;
        case 'overdue':
          aValue = a.overdue_invoice_count;
          bValue = b.overdue_invoice_count;
          break;
        default:
          aValue = a.outstanding_balance;
          bValue = b.outstanding_balance;
      }

      return order === 'asc' ? aValue - bValue : bValue - aValue;
    });

    return res.json({
      customers: sortedData,
      summary: {
        total_customers: sortedData.length,
        high_risk_count: sortedData.filter((c) => c.risk_level === 'high').length,
        medium_risk_count: sortedData.filter((c) => c.risk_level === 'medium').length,
        total_outstanding: sortedData.reduce((sum, c) => sum + c.outstanding_balance, 0),
      },
    });
  } catch (error: any) {
    console.error('Get credit risk dashboard error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get credit risk dashboard' },
    });
  }
}

/**
 * GET /api/admin/analytics/dashboard
 * Dashboard summary with today's stats
 */
export async function getDashboardStats(req: Request, res: Response) {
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

    const today = new Date().toISOString().split('T')[0];

    // Today's stats
    const todayStats = await db
      .selectFrom('orders')
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered'])
      .where(sql`DATE(orders.created_at)`, '=', today)
      .select([
        db.fn.count<number>('id').as('order_count'),
        db.fn.sum<number>('total').as('revenue'),
      ])
      .executeTakeFirst();

    // This month's stats
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthStats = await db
      .selectFrom('orders')
      .where('orders.status', 'in', ['confirmed', 'processing', 'shipped', 'delivered'])
      .where('orders.created_at', '>=', monthStart.toISOString())
      .select([
        db.fn.count<number>('id').as('order_count'),
        db.fn.sum<number>('total').as('revenue'),
      ])
      .executeTakeFirst();

    // Pending orders (all statuses that need action)
    const pendingCounts = await db
      .selectFrom('orders')
      .select([
        db.fn.count<number>('id').as('total_pending'),
        db.fn
          .count<number>('id')
          .filterWhere('status', '=', 'pending')
          .as('pending_payment'),
        db.fn
          .count<number>('id')
          .filterWhere('status', '=', 'pending_credit_review')
          .as('pending_credit_review'),
        db.fn
          .count<number>('id')
          .filterWhere('status', '=', 'confirmed')
          .as('confirmed'),
      ])
      .where('status', 'in', ['pending', 'pending_credit_review', 'confirmed'])
      .executeTakeFirst();

    // Low stock alerts
    const lowStockCount = await db
      .selectFrom('products')
      .select(db.fn.count<number>('id').as('count'))
      .where('is_active', '=', true)
      .where(sql`stock_quantity`, '<=', sql`reorder_level`)
      .executeTakeFirst();

    return res.json({
      today: {
        order_count: Number(todayStats?.order_count || 0),
        revenue: Number(todayStats?.revenue || 0),
      },
      this_month: {
        order_count: Number(monthStats?.order_count || 0),
        revenue: Number(monthStats?.revenue || 0),
      },
      pending_orders: {
        total: Number(pendingCounts?.total_pending || 0),
        pending_payment: Number(pendingCounts?.pending_payment || 0),
        pending_credit_review: Number(pendingCounts?.pending_credit_review || 0),
        confirmed: Number(pendingCounts?.confirmed || 0),
      },
      alerts: {
        low_stock_products: Number(lowStockCount?.count || 0),
      },
    });
  } catch (error: any) {
    console.error('Get dashboard stats error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get dashboard stats' },
    });
  }
}
