import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { z } from 'zod';
import { sql } from 'kysely';

// Validation schemas
const receiveInventorySchema = z.object({
  product_id: z.number().int().positive(),
  batch_number: z.string().min(1).max(100),
  expiry_date: z.string().optional(), // ISO date string or null
  supplier_name: z.string().min(1).max(255),
  quantity_received: z.number().int().positive(),
  received_date: z.string(), // ISO date string
  notes: z.string().optional(),
});

const adjustStockSchema = z.object({
  product_id: z.number().int().positive(),
  quantity_change: z.number().int().refine((val) => val !== 0, {
    message: 'Quantity change cannot be zero',
  }),
  reason: z.string().min(1).max(500),
  notes: z.string().optional(),
});

/**
 * Record inventory receipt
 * POST /api/admin/inventory/receive
 */
export async function receiveInventory(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate request body
    const data = receiveInventorySchema.parse(req.body);

    // Verify product exists
    const product = await db
      .selectFrom('products')
      .select(['id', 'name', 'stock_quantity'])
      .where('id', '=', data.product_id)
      .executeTakeFirst();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Start transaction
    await db.transaction().execute(async (trx) => {
      // Create inventory receipt
      await trx
        .insertInto('inventory_receipts')
        .values({
          product_id: data.product_id,
          batch_number: data.batch_number,
          expiry_date: data.expiry_date || null,
          supplier_name: data.supplier_name,
          quantity_received: data.quantity_received,
          received_date: data.received_date,
          notes: data.notes || null,
          created_by: userId,
        })
        .execute();

      // Update product stock
      await trx
        .updateTable('products')
        .set({
          stock_quantity: sql`stock_quantity + ${data.quantity_received}`,
          updated_at: sql`now()`,
        })
        .where('id', '=', data.product_id)
        .execute();
    });

    res.status(201).json({
      message: 'Inventory received successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Error receiving inventory:', error);
    res.status(500).json({ error: 'Failed to receive inventory' });
  }
}

/**
 * List inventory receipts
 * GET /api/admin/inventory/receipts?page=1&limit=20&product_id=5&supplier=xyz
 */
export async function listInventoryReceipts(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = (page - 1) * limit;

    const productId = req.query.product_id ? parseInt(req.query.product_id as string) : undefined;
    const supplier = req.query.supplier as string | undefined;
    const startDate = req.query.start_date as string | undefined;
    const endDate = req.query.end_date as string | undefined;

    // Build query
    let query = db
      .selectFrom('inventory_receipts as ir')
      .innerJoin('products as p', 'p.id', 'ir.product_id')
      .innerJoin('users as u', 'u.id', 'ir.created_by')
      .select([
        'ir.id',
        'ir.product_id',
        'p.name as product_name',
        'p.sku',
        'ir.batch_number',
        'ir.expiry_date',
        'ir.supplier_name',
        'ir.quantity_received',
        'ir.received_date',
        'ir.notes',
        'ir.created_by',
        'u.email as created_by_email',
        'ir.created_at',
      ]);

    // Apply filters
    if (productId) {
      query = query.where('ir.product_id', '=', productId);
    }

    if (supplier) {
      query = query.where('ir.supplier_name', 'ilike', `%${supplier}%`);
    }

    if (startDate) {
      query = query.where('ir.received_date', '>=', startDate);
    }

    if (endDate) {
      query = query.where('ir.received_date', '<=', endDate);
    }

    // Get total count
    const countResult = await query
      .select((eb) => eb.fn.countAll<number>().as('count'))
      .executeTakeFirst();

    const total = Number(countResult?.count || 0);

    // Get paginated receipts
    const receipts = await query
      .orderBy('ir.received_date', 'desc')
      .orderBy('ir.created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();

    const totalPages = Math.ceil(total / limit);

    res.json({
      receipts,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Error listing inventory receipts:', error);
    res.status(500).json({ error: 'Failed to list inventory receipts' });
  }
}

/**
 * Adjust stock quantity
 * POST /api/admin/inventory/adjust
 */
export async function adjustStock(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate request body
    const data = adjustStockSchema.parse(req.body);

    // Verify product exists
    const product = await db
      .selectFrom('products')
      .select(['id', 'name', 'stock_quantity'])
      .where('id', '=', data.product_id)
      .executeTakeFirst();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if adjustment would result in negative stock
    const newStock = product.stock_quantity + data.quantity_change;
    if (newStock < 0) {
      return res.status(400).json({
        error: 'Invalid stock adjustment',
        message: `Stock cannot be negative. Current stock: ${product.stock_quantity}, Adjustment: ${data.quantity_change}`,
      });
    }

    // Start transaction
    await db.transaction().execute(async (trx) => {
      // Create stock adjustment record
      await trx
        .insertInto('stock_adjustments')
        .values({
          product_id: data.product_id,
          quantity_change: data.quantity_change,
          reason: data.reason,
          notes: data.notes || null,
          created_by: userId,
        })
        .execute();

      // Update product stock
      await trx
        .updateTable('products')
        .set({
          stock_quantity: sql`stock_quantity + ${data.quantity_change}`,
          updated_at: sql`now()`,
        })
        .where('id', '=', data.product_id)
        .execute();
    });

    res.status(200).json({
      message: 'Stock adjusted successfully',
      new_stock: newStock,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Error adjusting stock:', error);
    res.status(500).json({ error: 'Failed to adjust stock' });
  }
}

/**
 * List stock adjustments
 * GET /api/admin/inventory/adjustments?page=1&limit=20&product_id=5
 */
export async function listStockAdjustments(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = (page - 1) * limit;

    const productId = req.query.product_id ? parseInt(req.query.product_id as string) : undefined;
    const startDate = req.query.start_date as string | undefined;
    const endDate = req.query.end_date as string | undefined;

    // Build query
    let query = db
      .selectFrom('stock_adjustments as sa')
      .innerJoin('products as p', 'p.id', 'sa.product_id')
      .innerJoin('users as u', 'u.id', 'sa.created_by')
      .select([
        'sa.id',
        'sa.product_id',
        'p.name as product_name',
        'p.sku',
        'sa.quantity_change',
        'sa.reason',
        'sa.notes',
        'sa.created_by',
        'u.email as created_by_email',
        'sa.created_at',
      ]);

    // Apply filters
    if (productId) {
      query = query.where('sa.product_id', '=', productId);
    }

    if (startDate) {
      query = query.where(sql`DATE(sa.created_at)`, '>=', startDate);
    }

    if (endDate) {
      query = query.where(sql`DATE(sa.created_at)`, '<=', endDate);
    }

    // Get total count
    const countResult = await query
      .select((eb) => eb.fn.countAll<number>().as('count'))
      .executeTakeFirst();

    const total = Number(countResult?.count || 0);

    // Get paginated adjustments
    const adjustments = await query
      .orderBy('sa.created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .execute();

    const totalPages = Math.ceil(total / limit);

    res.json({
      adjustments,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Error listing stock adjustments:', error);
    res.status(500).json({ error: 'Failed to list stock adjustments' });
  }
}

/**
 * List low-stock products
 * GET /api/admin/inventory/low-stock
 */
export async function listLowStockProducts(req: Request, res: Response) {
  try {
    const products = await db
      .selectFrom('products')
      .innerJoin('categories', 'products.category_id', 'categories.id')
      .select([
        'products.id',
        'products.sku',
        'products.name',
        'products.manufacturer',
        'products.stock_quantity',
        'products.low_stock_threshold',
        'products.base_price',
        'products.gst_rate',
        'categories.name as category_name',
      ])
      .where('products.is_active', '=', true)
      .where('products.stock_quantity', '>', 0)
      .where(sql`products.stock_quantity <= products.low_stock_threshold`)
      .orderBy('products.stock_quantity', 'asc')
      .execute();

    res.json({
      products,
      count: products.length,
    });
  } catch (error) {
    console.error('Error listing low-stock products:', error);
    res.status(500).json({ error: 'Failed to list low-stock products' });
  }
}

/**
 * List out-of-stock products
 * GET /api/admin/inventory/out-of-stock
 */
export async function listOutOfStockProducts(req: Request, res: Response) {
  try {
    const products = await db
      .selectFrom('products')
      .innerJoin('categories', 'products.category_id', 'categories.id')
      .select([
        'products.id',
        'products.sku',
        'products.name',
        'products.manufacturer',
        'products.stock_quantity',
        'products.low_stock_threshold',
        'products.base_price',
        'products.gst_rate',
        'categories.name as category_name',
      ])
      .where('products.is_active', '=', true)
      .where('products.stock_quantity', '=', 0)
      .orderBy('products.name', 'asc')
      .execute();

    res.json({
      products,
      count: products.length,
    });
  } catch (error) {
    console.error('Error listing out-of-stock products:', error);
    res.status(500).json({ error: 'Failed to list out-of-stock products' });
  }
}
