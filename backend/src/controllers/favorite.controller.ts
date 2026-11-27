import { Request, Response } from 'express';
import { db } from '../db/connection.js';

/**
 * Add product to favorites
 * POST /api/favorites
 */
export async function addFavorite(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { product_id } = req.body;

    if (!product_id || typeof product_id !== 'number') {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    // Get customer_id from user
    const user = await db
      .selectFrom('users')
      .select(['customer_id'])
      .where('id', '=', userId)
      .where('role', '=', 'customer')
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(403).json({ error: 'Only customers can add favorites' });
    }

    // Verify product exists
    const product = await db
      .selectFrom('products')
      .select(['id'])
      .where('id', '=', product_id)
      .where('is_active', '=', true)
      .executeTakeFirst();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if already favorited
    const existing = await db
      .selectFrom('favorites')
      .select(['id'])
      .where('customer_id', '=', user.customer_id)
      .where('product_id', '=', product_id)
      .executeTakeFirst();

    if (existing) {
      return res.status(200).json({ message: 'Product already in favorites' });
    }

    // Add to favorites
    await db
      .insertInto('favorites')
      .values({
        customer_id: user.customer_id,
        product_id: product_id,
      })
      .execute();

    res.status(201).json({ message: 'Product added to favorites' });
  } catch (error) {
    console.error('Error adding favorite:', error);
    res.status(500).json({ error: 'Failed to add favorite' });
  }
}

/**
 * List customer's favorites
 * GET /api/favorites
 */
export async function listFavorites(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get customer_id from user
    const user = await db
      .selectFrom('users')
      .select(['customer_id'])
      .where('id', '=', userId)
      .where('role', '=', 'customer')
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(403).json({ error: 'Only customers can view favorites' });
    }

    // Get favorites with product details
    const favorites = await db
      .selectFrom('favorites as f')
      .innerJoin('products as p', 'p.id', 'f.product_id')
      .innerJoin('categories as c', 'c.id', 'p.category_id')
      .select([
        'f.id as favorite_id',
        'f.product_id',
        'f.created_at as added_at',
        'p.id',
        'p.sku',
        'p.name',
        'p.description',
        'p.hsn_code',
        'p.manufacturer',
        'p.pack_size',
        'p.unit_of_measure',
        'p.base_price',
        'p.gst_rate',
        'p.category_id',
        'c.name as category_name',
        'p.stock_quantity',
        'p.low_stock_threshold',
        'p.is_active',
        'p.image_url',
      ])
      .where('f.customer_id', '=', user.customer_id)
      .where('p.is_active', '=', true)
      .orderBy('f.created_at', 'desc')
      .execute();

    // Calculate price_with_gst and stock status for each product
    const productsWithDetails = favorites.map((fav) => {
      const price_with_gst = fav.base_price * (1 + fav.gst_rate / 100);
      const in_stock = fav.stock_quantity > 0;
      const low_stock = fav.stock_quantity <= fav.low_stock_threshold && in_stock;

      return {
        ...fav,
        price_with_gst: parseFloat(price_with_gst.toFixed(2)),
        in_stock,
        low_stock,
      };
    });

    res.json({
      favorites: productsWithDetails,
      total: productsWithDetails.length,
    });
  } catch (error) {
    console.error('Error listing favorites:', error);
    res.status(500).json({ error: 'Failed to list favorites' });
  }
}

/**
 * Remove product from favorites
 * DELETE /api/favorites/:productId
 */
export async function removeFavorite(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const productId = parseInt(req.params.productId);
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    // Get customer_id from user
    const user = await db
      .selectFrom('users')
      .select(['customer_id'])
      .where('id', '=', userId)
      .where('role', '=', 'customer')
      .executeTakeFirst();

    if (!user || !user.customer_id) {
      return res.status(403).json({ error: 'Only customers can remove favorites' });
    }

    // Remove from favorites
    const result = await db
      .deleteFrom('favorites')
      .where('customer_id', '=', user.customer_id)
      .where('product_id', '=', productId)
      .executeTakeFirst();

    if (result.numDeletedRows === 0n) {
      return res.status(404).json({ error: 'Favorite not found' });
    }

    res.json({ message: 'Product removed from favorites' });
  } catch (error) {
    console.error('Error removing favorite:', error);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
}
