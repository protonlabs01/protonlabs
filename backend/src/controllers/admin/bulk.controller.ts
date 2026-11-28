import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { z } from 'zod';

// Validation schema for product import
const productImportSchema = z.object({
  sku: z.string().min(1).max(50),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  hsn_code: z.string().min(1).max(20),
  manufacturer: z.string().max(255).optional(),
  pack_size: z.string().max(50).optional(),
  unit_of_measure: z.string().max(20).optional(),
  base_price: z.number().positive(),
  gst_rate: z.number().min(0).max(100),
  category_id: z.number().int().positive(),
  stock_quantity: z.number().int().min(0),
  low_stock_threshold: z.number().int().min(0),
  image_url: z.string().url().optional().nullable(),
});

const productUpdateSchema = z.object({
  sku: z.string().min(1).max(50),
  base_price: z.number().positive().optional(),
  stock_quantity: z.number().int().min(0).optional(),
  low_stock_threshold: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
});

interface ImportResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    sku?: string;
    error: string;
  }>;
}

/**
 * Bulk import products from CSV
 * POST /api/admin/bulk/products/import
 */
export async function bulkImportProducts(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Check if user is admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    if (!req.file) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'CSV file is required' } });
    }

    // Parse CSV
    const csvContent = req.file.buffer.toString('utf-8');
    let records: any[];

    try {
      records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch (error) {
      return res.status(400).json({
        error: { code: 'INVALID_CSV', message: 'Failed to parse CSV file' }
      });
    }

    const result: ImportResult = {
      success: 0,
      failed: 0,
      errors: [],
    };

    // Process each row
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNum = i + 2; // +2 because row 1 is header and array is 0-indexed

      try {
        // Convert string values to appropriate types
        const data = {
          sku: row.sku,
          name: row.name,
          description: row.description || null,
          hsn_code: row.hsn_code,
          manufacturer: row.manufacturer || null,
          pack_size: row.pack_size || null,
          unit_of_measure: row.unit_of_measure || null,
          base_price: parseFloat(row.base_price),
          gst_rate: parseFloat(row.gst_rate),
          category_id: parseInt(row.category_id),
          stock_quantity: parseInt(row.stock_quantity),
          low_stock_threshold: parseInt(row.low_stock_threshold),
          image_url: row.image_url || null,
        };

        // Validate
        const validated = productImportSchema.parse(data);

        // Check if SKU already exists
        const existing = await db
          .selectFrom('products')
          .select(['id'])
          .where('sku', '=', validated.sku)
          .executeTakeFirst();

        if (existing) {
          result.failed++;
          result.errors.push({
            row: rowNum,
            sku: validated.sku,
            error: 'SKU already exists',
          });
          continue;
        }

        // Insert product
        await db
          .insertInto('products')
          .values(validated)
          .execute();

        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push({
          row: rowNum,
          sku: row.sku,
          error: error.message || 'Validation failed',
        });
      }
    }

    return res.json(result);
  } catch (error: any) {
    console.error('Bulk import error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Bulk import failed' }
    });
  }
}

/**
 * Bulk update products from CSV
 * POST /api/admin/bulk/products/update
 */
export async function bulkUpdateProducts(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Check if user is admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    if (!req.file) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'CSV file is required' } });
    }

    // Parse CSV
    const csvContent = req.file.buffer.toString('utf-8');
    let records: any[];

    try {
      records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch (error) {
      return res.status(400).json({
        error: { code: 'INVALID_CSV', message: 'Failed to parse CSV file' }
      });
    }

    const result: ImportResult = {
      success: 0,
      failed: 0,
      errors: [],
    };

    // Process each row
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNum = i + 2;

      try {
        // Convert string values to appropriate types
        const data: any = {
          sku: row.sku,
        };

        if (row.base_price !== undefined && row.base_price !== '') {
          data.base_price = parseFloat(row.base_price);
        }
        if (row.stock_quantity !== undefined && row.stock_quantity !== '') {
          data.stock_quantity = parseInt(row.stock_quantity);
        }
        if (row.low_stock_threshold !== undefined && row.low_stock_threshold !== '') {
          data.low_stock_threshold = parseInt(row.low_stock_threshold);
        }
        if (row.is_active !== undefined && row.is_active !== '') {
          data.is_active = row.is_active === 'true' || row.is_active === '1';
        }

        // Validate
        const validated = productUpdateSchema.parse(data);

        // Check if product exists
        const existing = await db
          .selectFrom('products')
          .select(['id'])
          .where('sku', '=', validated.sku)
          .executeTakeFirst();

        if (!existing) {
          result.failed++;
          result.errors.push({
            row: rowNum,
            sku: validated.sku,
            error: 'Product not found',
          });
          continue;
        }

        // Update product
        const { sku, ...updateData } = validated;
        await db
          .updateTable('products')
          .set(updateData)
          .where('sku', '=', sku)
          .execute();

        result.success++;
      } catch (error: any) {
        result.failed++;
        result.errors.push({
          row: rowNum,
          sku: row.sku,
          error: error.message || 'Validation failed',
        });
      }
    }

    return res.json(result);
  } catch (error: any) {
    console.error('Bulk update error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Bulk update failed' }
    });
  }
}

/**
 * Export orders to CSV
 * GET /api/admin/bulk/orders/export
 */
export async function exportOrders(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Check if user is admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    // Build query with filters
    let query = db
      .selectFrom('orders')
      .innerJoin('customers', 'orders.customer_id', 'customers.id')
      .select([
        'orders.id',
        'orders.order_number',
        'orders.customer_id',
        'customers.organization_name',
        'orders.total_amount',
        'orders.status',
        'orders.payment_type',
        'orders.payment_status',
        'orders.created_at',
        'orders.updated_at',
      ])
      .orderBy('orders.created_at', 'desc');

    // Apply filters if provided
    if (req.query.status) {
      query = query.where('orders.status', '=', req.query.status as string);
    }
    if (req.query.payment_type) {
      query = query.where('orders.payment_type', '=', req.query.payment_type as string);
    }
    if (req.query.customer_id) {
      query = query.where('orders.customer_id', '=', parseInt(req.query.customer_id as string));
    }

    const orders = await query.execute();

    // Convert to CSV
    const csv = stringify(orders, {
      header: true,
      columns: [
        { key: 'id', header: 'Order ID' },
        { key: 'order_number', header: 'Order Number' },
        { key: 'customer_id', header: 'Customer ID' },
        { key: 'organization_name', header: 'Organization' },
        { key: 'total_amount', header: 'Total Amount' },
        { key: 'status', header: 'Status' },
        { key: 'payment_type', header: 'Payment Type' },
        { key: 'payment_status', header: 'Payment Status' },
        { key: 'created_at', header: 'Created At' },
        { key: 'updated_at', header: 'Updated At' },
      ],
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=orders-${Date.now()}.csv`);
    return res.send(csv);
  } catch (error: any) {
    console.error('Export error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Export failed' }
    });
  }
}

/**
 * Get CSV template for product import
 * GET /api/admin/bulk/products/template
 */
export async function getProductTemplate(req: Request, res: Response) {
  const template = stringify([
    {
      sku: 'EXAMPLE-001',
      name: 'Example Product',
      description: 'Product description',
      hsn_code: '12345678',
      manufacturer: 'Example Manufacturer',
      pack_size: '100g',
      unit_of_measure: 'g',
      base_price: '500',
      gst_rate: '18',
      category_id: '1',
      stock_quantity: '100',
      low_stock_threshold: '10',
      image_url: '',
    },
  ], {
    header: true,
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=product-import-template.csv');
  return res.send(template);
}

/**
 * Get CSV template for product update
 * GET /api/admin/bulk/products/update-template
 */
export async function getProductUpdateTemplate(req: Request, res: Response) {
  const template = stringify([
    {
      sku: 'EXAMPLE-001',
      base_price: '550',
      stock_quantity: '150',
      low_stock_threshold: '15',
      is_active: 'true',
    },
  ], {
    header: true,
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=product-update-template.csv');
  return res.send(template);
}
