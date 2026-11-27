import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { db } from '../db/connection.js';
import { sql } from 'kysely';

describe('Cart API', () => {
  let authCookie: string;
  let testUserId: number;
  let testCustomerId: number;
  let testProductId: number;

  beforeAll(async () => {
    // Clean up any existing test data first
    await db.deleteFrom('users').where('email', '=', 'carttest@example.com').execute();
    await db.deleteFrom('customers').where('email', '=', 'carttest@example.com').execute();

    // Create test customer
    const customer = await db
      .insertInto('customers')
      .values({
        organization_name: 'Test Cart Org',
        contact_person_name: 'Cart Test User',
        email: 'carttest@example.com',
        phone: '1234567890',
        gstin: 'CARTTEST123456',
        billing_address: {
          line1: '123 Test St',
          line2: null,
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      })
      .returningAll()
      .executeTakeFirst();

    testCustomerId = customer!.id;

    // Create test user (password: password123)
    const user = await db
      .insertInto('users')
      .values({
        customer_id: testCustomerId,
        email: 'carttest@example.com',
        password_hash: '$2b$10$RH/zV5kdkcst221jFpd91.KrJPYryTJXbn.f7lYMZ1F6z6sIsdk3S',
        role: 'customer',
      })
      .returningAll()
      .executeTakeFirst();

    testUserId = user!.id;

    // Create test category
    const category = await db
      .insertInto('categories')
      .values({
        name: 'Cart Test Category',
        slug: 'cart-test-category',
      })
      .returningAll()
      .executeTakeFirst();

    // Create test product
    const product = await db
      .insertInto('products')
      .values({
        sku: 'CART-TEST-001',
        name: 'Cart Test Product',
        description: 'Test product for cart',
        hsn_code: '12345678',
        manufacturer: 'Test Manufacturer',
        pack_size: '100g',
        unit_of_measure: 'g',
        base_price: 500,
        gst_rate: 18,
        category_id: category!.id,
        stock_quantity: 100,
        low_stock_threshold: 10,
      })
      .returningAll()
      .executeTakeFirst();

    testProductId = product!.id;

    // Login to get auth cookie
    const loginRes = await request(app).post('/api/auth/login/customer').send({
      email: 'carttest@example.com',
      password: 'password123',
    });

    if (loginRes.status !== 200) {
      throw new Error(`Login failed: ${JSON.stringify(loginRes.body)}`);
    }

    authCookie = loginRes.headers['set-cookie']?.[0];
    if (!authCookie) {
      throw new Error('No cookie returned from login');
    }
  });

  afterAll(async () => {
    // Clean up test data
    await db.deleteFrom('cart_items').where('user_id', '=', testUserId).execute();
    await db.deleteFrom('products').where('sku', '=', 'CART-TEST-001').execute();
    await db.deleteFrom('users').where('id', '=', testUserId).execute();
    await db.deleteFrom('customers').where('id', '=', testCustomerId).execute();
    await db
      .deleteFrom('categories')
      .where('slug', '=', 'cart-test-category')
      .execute();
  });

  beforeEach(async () => {
    // Clear cart before each test
    await db.deleteFrom('cart_items').where('user_id', '=', testUserId).execute();
  });

  describe('POST /api/cart/items', () => {
    it('should add product to cart', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          product_id: testProductId,
          quantity: 2,
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Added to cart');
    });

    it('should require authentication', async () => {
      const res = await request(app).post('/api/cart/items').send({
        product_id: testProductId,
        quantity: 2,
      });

      expect(res.status).toBe(401);
    });

    it('should validate product_id', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          quantity: 2,
        });

      expect(res.status).toBe(400);
    });

    it('should validate quantity is positive', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          product_id: testProductId,
          quantity: 0,
        });

      expect(res.status).toBe(400);
    });

    it('should check product exists', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          product_id: 999999,
          quantity: 2,
        });

      expect(res.status).toBe(404);
      expect(res.body.error.message).toContain('Product not found');
    });

    it('should check stock availability', async () => {
      const res = await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          product_id: testProductId,
          quantity: 150, // More than available stock
        });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('available');
    });

    it('should update quantity if product already in cart', async () => {
      // Add first time
      await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          product_id: testProductId,
          quantity: 2,
        });

      // Add again
      const res = await request(app)
        .post('/api/cart/items')
        .set('Cookie', authCookie)
        .send({
          product_id: testProductId,
          quantity: 3,
        });

      expect(res.status).toBe(200); // 200 when updating existing item

      // Check cart has combined quantity
      const cartRes = await request(app).get('/api/cart').set('Cookie', authCookie);

      expect(cartRes.body.items[0].quantity).toBe(5);
    });
  });

  describe('GET /api/cart', () => {
    beforeEach(async () => {
      // Add test items to cart
      await db
        .insertInto('cart_items')
        .values({
          user_id: testUserId,
          product_id: testProductId,
          quantity: 2,
        })
        .execute();
    });

    it('should get cart with items', async () => {
      const res = await request(app).get('/api/cart').set('Cookie', authCookie);

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].product_id).toBe(testProductId);
      expect(res.body.items[0].quantity).toBe(2);
      expect(res.body.items[0].name).toBe('Cart Test Product');
      expect(res.body.itemCount).toBe(2);
    });

    it('should include totals in cart response', async () => {
      const res = await request(app).get('/api/cart').set('Cookie', authCookie);

      expect(res.status).toBe(200);
      expect(res.body.totals).toBeDefined();
      expect(res.body.totals.subtotal).toBe(1000); // 2 * 500
      expect(res.body.totals.gst).toBeDefined();
      expect(res.body.totals.total).toBeGreaterThan(1000);
    });

    it('should return empty cart when no items', async () => {
      await db.deleteFrom('cart_items').where('user_id', '=', testUserId).execute();

      const res = await request(app).get('/api/cart').set('Cookie', authCookie);

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(0);
      expect(res.body.itemCount).toBe(0);
    });

    it('should require authentication', async () => {
      const res = await request(app).get('/api/cart');

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/cart/items/:id', () => {
    let cartItemId: number;

    beforeEach(async () => {
      const item = await db
        .insertInto('cart_items')
        .values({
          user_id: testUserId,
          product_id: testProductId,
          quantity: 2,
        })
        .returningAll()
        .executeTakeFirst();

      cartItemId = item!.id;
    });

    it('should update cart item quantity', async () => {
      const res = await request(app)
        .patch(`/api/cart/items/${cartItemId}`)
        .set('Cookie', authCookie)
        .send({
          quantity: 5,
        });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Cart item updated');
    });

    it('should validate quantity is positive', async () => {
      const res = await request(app)
        .patch(`/api/cart/items/${cartItemId}`)
        .set('Cookie', authCookie)
        .send({
          quantity: -1,
        });

      expect(res.status).toBe(400);
    });

    it('should check stock availability', async () => {
      const res = await request(app)
        .patch(`/api/cart/items/${cartItemId}`)
        .set('Cookie', authCookie)
        .send({
          quantity: 150,
        });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('available');
    });

    it('should not allow updating other users cart items', async () => {
      // Create another user's cart item
      const otherUser = await db
        .insertInto('users')
        .values({
          email: `other${Date.now()}@example.com`,
          password_hash: '$2b$10$hash',
          role: 'customer',
        })
        .returningAll()
        .executeTakeFirst();

      const otherItem = await db
        .insertInto('cart_items')
        .values({
          user_id: otherUser!.id,
          product_id: testProductId,
          quantity: 1,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .patch(`/api/cart/items/${otherItem!.id}`)
        .set('Cookie', authCookie)
        .send({
          quantity: 5,
        });

      expect(res.status).toBe(404);

      // Cleanup
      await db.deleteFrom('cart_items').where('id', '=', otherItem!.id).execute();
      await db.deleteFrom('users').where('id', '=', otherUser!.id).execute();
    });

    it('should require authentication', async () => {
      const res = await request(app).patch(`/api/cart/items/${cartItemId}`).send({
        quantity: 5,
      });

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/cart/items/:id', () => {
    let cartItemId: number;

    beforeEach(async () => {
      const item = await db
        .insertInto('cart_items')
        .values({
          user_id: testUserId,
          product_id: testProductId,
          quantity: 2,
        })
        .returningAll()
        .executeTakeFirst();

      cartItemId = item!.id;
    });

    it('should remove item from cart', async () => {
      const res = await request(app)
        .delete(`/api/cart/items/${cartItemId}`)
        .set('Cookie', authCookie);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Item removed from cart');

      // Verify item is gone
      const cartRes = await request(app).get('/api/cart').set('Cookie', authCookie);

      expect(cartRes.body.items).toHaveLength(0);
    });

    it('should not allow deleting other users cart items', async () => {
      // Create another user's cart item
      const otherUser = await db
        .insertInto('users')
        .values({
          email: `other${Date.now() + 1}@example.com`,
          password_hash: '$2b$10$hash',
          role: 'customer',
        })
        .returningAll()
        .executeTakeFirst();

      const otherItem = await db
        .insertInto('cart_items')
        .values({
          user_id: otherUser!.id,
          product_id: testProductId,
          quantity: 1,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .delete(`/api/cart/items/${otherItem!.id}`)
        .set('Cookie', authCookie);

      expect(res.status).toBe(404);

      // Cleanup
      await db.deleteFrom('cart_items').where('id', '=', otherItem!.id).execute();
      await db.deleteFrom('users').where('id', '=', otherUser!.id).execute();
    });

    it('should require authentication', async () => {
      const res = await request(app).delete(`/api/cart/items/${cartItemId}`);

      expect(res.status).toBe(401);
    });
  });
});
