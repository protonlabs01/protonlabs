import { Request, Response } from 'express';
import { db } from '../db/connection.js';

export async function listProducts(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : null;

    let query = db
      .selectFrom('products')
      .where('products.is_active', '=', true);

    if (categoryId) {
      query = query.where('products.category_id', '=', categoryId);
    }

    const [rawProducts, countResult] = await Promise.all([
      query
        .selectAll()
        .orderBy('name', 'asc')
        .limit(limit)
        .offset(offset)
        .execute(),
      db
        .selectFrom('products')
        .select(db.fn.count('id').as('count'))
        .where('is_active', '=', true)
        .$if(categoryId !== null, (qb) => qb.where('category_id', '=', categoryId!))
        .executeTakeFirst(),
    ]);

    const categoryIds = [...new Set(rawProducts.map((p) => p.category_id))];
    const categories = await db
      .selectFrom('categories')
      .selectAll()
      .where('id', 'in', categoryIds)
      .execute();

    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    const products = rawProducts.map((p) => ({
      ...p,
      category_name: categoryMap.get(p.category_id) || null,
    }));

    const total = Number(countResult?.count || 0);
    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      products: products.map((p) => ({
        ...p,
        price_with_gst: Number(p.base_price) * (1 + Number(p.gst_rate) / 100),
        in_stock: p.stock_quantity > 0,
        low_stock: p.stock_quantity <= p.low_stock_threshold,
      })),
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
    console.error('List products error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch products',
      },
    });
  }
}

export async function getProductById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const product = await db
      .selectFrom('products')
      .selectAll()
      .where('id', '=', parseInt(id))
      .where('is_active', '=', true)
      .executeTakeFirst();

    if (!product) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Product not found',
        },
      });
    }

    const category = await db
      .selectFrom('categories')
      .selectAll()
      .where('id', '=', product.category_id)
      .executeTakeFirst();

    const basePrice = Number(product.base_price);
    const gstRate = Number(product.gst_rate);
    const gstAmount = basePrice * (gstRate / 100);
    const priceWithGst = basePrice + gstAmount;

    return res.status(200).json({
      ...product,
      category_name: category?.name || null,
      base_price: basePrice,
      gst_rate: gstRate,
      gst_amount: gstAmount,
      price_with_gst: priceWithGst,
      in_stock: product.stock_quantity > 0,
      low_stock: product.stock_quantity <= product.low_stock_threshold,
    });
  } catch (error) {
    console.error('Get product error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch product',
      },
    });
  }
}
