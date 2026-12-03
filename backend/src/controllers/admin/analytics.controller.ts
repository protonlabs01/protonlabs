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
