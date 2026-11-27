import { Request, Response } from 'express';
import { db } from '../db/connection.js';
import { calculateCartTotals } from '../utils/gst.js';

/**
 * GET /api/cart
 * Get current user's cart with totals
 */
export async function getCart(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    // Get user to fetch their state
    const user = await db
      .selectFrom('users')
      .leftJoin('customers', 'users.customer_id', 'customers.id')
      .where('users.id', '=', userId)
      .select(['customers.billing_address'])
      .executeTakeFirst();

    if (!user || !user.billing_address) {
      return res.status(400).json({
        error: { code: 'BAD_REQUEST', message: 'Customer state not found' },
      });
    }

    const customerState = (user.billing_address as any).state;

    // Get cart items with product details
    const cartItems = await db
      .selectFrom('cart_items')
      .innerJoin('products', 'cart_items.product_id', 'products.id')
      .where('cart_items.user_id', '=', userId)
      .where('products.is_active', '=', true)
      .select([
        'cart_items.id',
        'cart_items.product_id',
        'cart_items.quantity',
        'products.sku',
        'products.name',
        'products.base_price',
        'products.gst_rate',
        'products.pack_size',
        'products.unit_of_measure',
        'products.stock_quantity',
        'products.image_url',
      ])
      .execute();

    // Calculate totals
    const totals = calculateCartTotals(
      cartItems.map((item) => ({
        quantity: item.quantity,
        basePrice: Number(item.base_price),
        gstRate: Number(item.gst_rate),
      })),
      customerState
    );

    return res.json({
      items: cartItems.map((item) => ({
        ...item,
        base_price: Number(item.base_price),
        gst_rate: Number(item.gst_rate),
      })),
      totals,
      itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
    });
  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch cart' },
    });
  }
}

/**
 * POST /api/cart/items
 * Add product to cart or update quantity if already exists
 */
export async function addToCart(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || quantity < 1) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid product_id or quantity' },
      });
    }

    // Verify product exists and is active
    const product = await db
      .selectFrom('products')
      .where('id', '=', product_id)
      .where('is_active', '=', true)
      .select(['id', 'stock_quantity'])
      .executeTakeFirst();

    if (!product) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Product not found or inactive' },
      });
    }

    // Check stock availability
    if (quantity > product.stock_quantity) {
      return res.status(400).json({
        error: {
          code: 'INSUFFICIENT_STOCK',
          message: `Only ${product.stock_quantity} units available`,
        },
      });
    }

    // Check if item already in cart
    const existingItem = await db
      .selectFrom('cart_items')
      .where('user_id', '=', userId)
      .where('product_id', '=', product_id)
      .select(['id', 'quantity'])
      .executeTakeFirst();

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.stock_quantity) {
        return res.status(400).json({
          error: {
            code: 'INSUFFICIENT_STOCK',
            message: `Only ${product.stock_quantity} units available`,
          },
        });
      }

      await db
        .updateTable('cart_items')
        .set({ quantity: newQuantity, updated_at: new Date().toISOString() })
        .where('id', '=', existingItem.id)
        .execute();

      return res.json({ message: 'Cart updated', cart_item_id: existingItem.id });
    } else {
      // Add new item
      const result = await db
        .insertInto('cart_items')
        .values({
          user_id: userId,
          product_id,
          quantity,
        })
        .returningAll()
        .executeTakeFirst();

      return res.status(201).json({ message: 'Added to cart', cart_item_id: result!.id });
    }
  } catch (error) {
    console.error('Add to cart error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to add to cart' },
    });
  }
}

/**
 * PATCH /api/cart/items/:id
 * Update cart item quantity
 */
export async function updateCartItem(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Quantity must be at least 1' },
      });
    }

    // Verify cart item belongs to user
    const cartItem = await db
      .selectFrom('cart_items')
      .innerJoin('products', 'cart_items.product_id', 'products.id')
      .where('cart_items.id', '=', parseInt(id))
      .where('cart_items.user_id', '=', userId)
      .select(['cart_items.id', 'products.stock_quantity'])
      .executeTakeFirst();

    if (!cartItem) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Cart item not found' },
      });
    }

    // Check stock availability
    if (quantity > cartItem.stock_quantity) {
      return res.status(400).json({
        error: {
          code: 'INSUFFICIENT_STOCK',
          message: `Only ${cartItem.stock_quantity} units available`,
        },
      });
    }

    await db
      .updateTable('cart_items')
      .set({ quantity, updated_at: new Date().toISOString() })
      .where('id', '=', parseInt(id))
      .execute();

    return res.json({ message: 'Cart item updated' });
  } catch (error) {
    console.error('Update cart item error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update cart item' },
    });
  }
}

/**
 * DELETE /api/cart/items/:id
 * Remove item from cart
 */
export async function removeFromCart(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    const { id } = req.params;

    // Verify cart item belongs to user before deleting
    const cartItem = await db
      .selectFrom('cart_items')
      .where('id', '=', parseInt(id))
      .where('user_id', '=', userId)
      .select(['id'])
      .executeTakeFirst();

    if (!cartItem) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Cart item not found' },
      });
    }

    await db.deleteFrom('cart_items').where('id', '=', parseInt(id)).execute();

    return res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to remove item' },
    });
  }
}

/**
 * DELETE /api/cart
 * Clear entire cart
 */
export async function clearCart(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      });
    }

    await db.deleteFrom('cart_items').where('user_id', '=', userId).execute();

    return res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to clear cart' },
    });
  }
}
