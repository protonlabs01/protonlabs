import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { sql } from 'kysely';

export async function listProducts(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const categoryId = req.query.categoryId ? parseInt(req.query.categoryId as string) : null;
    const searchQuery = req.query.search as string | undefined;
    const manufacturer = req.query.manufacturer as string | undefined;
    const inStock = req.query.in_stock === 'true' ? true : req.query.in_stock === 'false' ? false : undefined;
    const sortBy = (req.query.sort as string) || 'relevance';

    let query = db
      .selectFrom('products')
      .where('products.is_active', '=', true);

    // Search filter
    if (searchQuery && searchQuery.trim()) {
      query = query.where(({ eb, or }) =>
        or([
          // Full-text search
          sql<boolean>`search_vector @@ plainto_tsquery('english', ${searchQuery})`,
          // Fuzzy match on name for typo tolerance
          sql<boolean>`similarity(name, ${searchQuery}) > 0.3`,
        ])
      );
    }

    // Category filter
    if (categoryId) {
      query = query.where('products.category_id', '=', categoryId);
    }

    // Manufacturer filter
    if (manufacturer) {
      query = query.where('products.manufacturer', '=', manufacturer);
    }

    // Stock filter
    if (inStock !== undefined) {
      if (inStock) {
        query = query.where('products.stock_quantity', '>', 0);
      } else {
        query = query.where('products.stock_quantity', '=', 0);
      }
    }

    // Add sorting
    if (searchQuery && sortBy === 'relevance') {
      // Sort by relevance when searching
      query = query.orderBy(
        sql<number>`ts_rank(search_vector, plainto_tsquery('english', ${searchQuery})) + similarity(name, ${searchQuery})`,
        'desc'
      );
    } else if (sortBy === 'price_asc') {
      query = query.orderBy('base_price', 'asc');
    } else if (sortBy === 'price_desc') {
      query = query.orderBy('base_price', 'desc');
    } else if (sortBy === 'name_asc') {
      query = query.orderBy('name', 'asc');
    } else {
      // Default sort
      query = query.orderBy('name', 'asc');
    }

    // Build count query with same filters
    let countQuery = db
      .selectFrom('products')
      .select(db.fn.count('id').as('count'))
      .where('is_active', '=', true);

    if (searchQuery && searchQuery.trim()) {
      countQuery = countQuery.where(({ or }) =>
        or([
          sql<boolean>`search_vector @@ plainto_tsquery('english', ${searchQuery})`,
          sql<boolean>`similarity(name, ${searchQuery}) > 0.3`,
        ])
      );
    }
    if (categoryId !== null) {
      countQuery = countQuery.where('category_id', '=', categoryId);
    }
    if (manufacturer) {
      countQuery = countQuery.where('manufacturer', '=', manufacturer);
    }
    if (inStock !== undefined) {
      if (inStock) {
        countQuery = countQuery.where('stock_quantity', '>', 0);
      } else {
        countQuery = countQuery.where('stock_quantity', '=', 0);
      }
    }

    const [rawProducts, countResult] = await Promise.all([
      query
        .selectAll()
        .limit(limit)
        .offset(offset)
        .execute(),
      countQuery.executeTakeFirst(),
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

export async function searchAutocomplete(req: Request, res: Response) {
  try {
    const searchQuery = req.query.q as string;

    if (!searchQuery || searchQuery.trim().length < 2) {
      return res.json({ suggestions: [] });
    }

    const products = await db
      .selectFrom('products')
      .select([
        'id',
        'name',
        'sku',
        'manufacturer',
        'base_price',
        'gst_rate',
        'image_url',
        'stock_quantity',
      ])
      .where('is_active', '=', true)
      .where(({ or }) =>
        or([
          sql<boolean>`search_vector @@ plainto_tsquery('english', ${searchQuery})`,
          sql<boolean>`similarity(name, ${searchQuery}) > 0.3`,
        ])
      )
      .orderBy(
        sql<number>`ts_rank(search_vector, plainto_tsquery('english', ${searchQuery})) + similarity(name, ${searchQuery})`,
        'desc'
      )
      .limit(5)
      .execute();

    const suggestions = products.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      manufacturer: p.manufacturer,
      price: Number(p.base_price),
      price_with_gst: Number(p.base_price) * (1 + Number(p.gst_rate) / 100),
      image_url: p.image_url,
      in_stock: p.stock_quantity > 0,
    }));

    return res.json({ suggestions });
  } catch (error) {
    console.error('Autocomplete error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch suggestions',
      },
    });
  }
}
