import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { db } from '../db/connection.js';
import { hashPassword } from '../utils/password.js';

describe('Admin Product Management', () => {
  let adminSessionCookie: string;
  let testCategoryId: number;
  let testProductId: number;

  beforeAll(async () => {
    // Create test admin user
    const hashedPassword = await hashPassword('password123');
    await db
      .insertInto('users')
      .values({
        email: 'testadmin@test.com',
        password_hash: hashedPassword,
        role: 'admin',
        is_active: true,
      })
      .onConflict((oc) => oc.column('email').doNothing())
      .execute();

    // Login as admin
    const loginRes = await request(app).post('/api/auth/login/admin').send({
      email: 'testadmin@test.com',
      password: 'password123',
    });

    if (loginRes.status !== 200 || !loginRes.headers['set-cookie']) {
      throw new Error(`Admin login failed: ${loginRes.status} ${JSON.stringify(loginRes.body)}`);
    }

    adminSessionCookie = loginRes.headers['set-cookie'][0];

    // Create test category
    const category = await db
      .insertInto('categories')
      .values({
        name: 'Test Category Admin',
        slug: 'test-category-admin',
      })
      .returningAll()
      .executeTakeFirst();
    testCategoryId = category!.id;
  });

  afterAll(async () => {
    // Cleanup
    if (testProductId) {
      await db.deleteFrom('products').where('id', '=', testProductId).execute();
    }
    await db.deleteFrom('categories').where('id', '=', testCategoryId).execute();
    await db.deleteFrom('users').where('email', '=', 'testadmin@test.com').execute();
  });

  describe('POST /api/admin/products', () => {
    it('should create a new product', async () => {
      const productData = {
        sku: 'TEST-ADMIN-001',
        name: 'Admin Test Product',
        description: 'Test product description',
        hsn_code: '12345678',
        manufacturer: 'Test Manufacturer',
        pack_size: '100g',
        unit_of_measure: 'bottle',
        base_price: 500.0,
        gst_rate: 18.0,
        category_id: testCategoryId,
        stock_quantity: 100,
        low_stock_threshold: 20,
        is_active: true,
      };

      const res = await request(app)
        .post('/api/admin/products')
        .set('Cookie', adminSessionCookie)
        .send(productData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.sku).toBe(productData.sku);
      expect(res.body.name).toBe(productData.name);
      expect(res.body.base_price).toBe(productData.base_price.toString());

      testProductId = res.body.id;
    });

    it('should reject duplicate SKU', async () => {
      const productData = {
        sku: 'TEST-ADMIN-001',
        name: 'Duplicate SKU Product',
        description: 'Test',
        hsn_code: '12345678',
        manufacturer: 'Test',
        pack_size: '100g',
        unit_of_measure: 'bottle',
        base_price: 500.0,
        gst_rate: 18.0,
        category_id: testCategoryId,
        stock_quantity: 100,
        low_stock_threshold: 20,
        is_active: true,
      };

      const res = await request(app)
        .post('/api/admin/products')
        .set('Cookie', adminSessionCookie)
        .send(productData);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('SKU already exists');
    });

    it('should reject invalid category', async () => {
      const productData = {
        sku: 'TEST-ADMIN-002',
        name: 'Invalid Category Product',
        description: 'Test',
        hsn_code: '12345678',
        manufacturer: 'Test',
        pack_size: '100g',
        unit_of_measure: 'bottle',
        base_price: 500.0,
        gst_rate: 18.0,
        category_id: 99999,
        stock_quantity: 100,
        low_stock_threshold: 20,
        is_active: true,
      };

      const res = await request(app)
        .post('/api/admin/products')
        .set('Cookie', adminSessionCookie)
        .send(productData);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('Category does not exist');
    });

    it('should require authentication', async () => {
      const res = await request(app).post('/api/admin/products').send({
        sku: 'TEST-003',
        name: 'Test',
        category_id: testCategoryId,
      });

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/admin/products/:id', () => {
    it('should update product', async () => {
      const updateData = {
        name: 'Updated Product Name',
        base_price: 600.0,
        stock_quantity: 150,
      };

      const res = await request(app)
        .patch(`/api/admin/products/${testProductId}`)
        .set('Cookie', adminSessionCookie)
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe(updateData.name);
      expect(res.body.base_price).toBe(updateData.base_price.toString());
      expect(res.body.stock_quantity).toBe(updateData.stock_quantity);
    });

    it('should reject updating to duplicate SKU', async () => {
      // Create another product
      const product2 = await db
        .insertInto('products')
        .values({
          sku: 'TEST-ADMIN-UNIQUE',
          name: 'Unique Product',
          description: 'Test',
          hsn_code: '12345678',
          manufacturer: 'Test',
          pack_size: '100g',
          unit_of_measure: 'bottle',
          base_price: 500.0,
          gst_rate: 18.0,
          category_id: testCategoryId,
          stock_quantity: 100,
          low_stock_threshold: 20,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .patch(`/api/admin/products/${product2!.id}`)
        .set('Cookie', adminSessionCookie)
        .send({ sku: 'TEST-ADMIN-001' });

      expect(res.status).toBe(409);
      expect(res.body.error.message).toContain('SKU already exists');

      // Cleanup
      await db.deleteFrom('products').where('id', '=', product2!.id).execute();
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app)
        .patch('/api/admin/products/99999')
        .set('Cookie', adminSessionCookie)
        .send({ name: 'Updated' });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/admin/products/:id', () => {
    it('should soft delete product with orders', async () => {
      // Create a customer and order for this product
      const customer = await db
        .insertInto('customers')
        .values({
          email: 'deletecustomer@test.com',
          password_hash: 'hash',
          name: 'Delete Test',
          company_name: 'Test Co',
          gstin: '12ABCDE1234F1Z5',
          state: 'Maharashtra',
          has_credit_account: false,
        })
        .returningAll()
        .executeTakeFirst();

      const order = await db
        .insertInto('orders')
        .values({
          customer_id: customer!.id,
          status: 'pending',
          subtotal: 500.0,
          gst_amount: 90.0,
          total_amount: 590.0,
          billing_address: 'Test Address',
          shipping_address: 'Test Address',
        })
        .returningAll()
        .executeTakeFirst();

      await db
        .insertInto('order_items')
        .values({
          order_id: order!.id,
          product_id: testProductId,
          quantity: 1,
          unit_price: 500.0,
          gst_rate: 18.0,
          gst_amount: 90.0,
          total_price: 590.0,
        })
        .execute();

      const res = await request(app)
        .delete(`/api/admin/products/${testProductId}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.soft_delete).toBe(true);
      expect(res.body.message).toContain('marked as inactive');

      // Verify product is inactive
      const product = await db
        .selectFrom('products')
        .where('id', '=', testProductId)
        .selectAll()
        .executeTakeFirst();

      expect(product!.is_active).toBe(false);

      // Cleanup
      await db.deleteFrom('order_items').where('order_id', '=', order!.id).execute();
      await db.deleteFrom('orders').where('id', '=', order!.id).execute();
      await db.deleteFrom('customers').where('id', '=', customer!.id).execute();
    });

    it('should hard delete product without orders', async () => {
      // Create a product without orders
      const product = await db
        .insertInto('products')
        .values({
          sku: 'TEST-DELETE-HARD',
          name: 'Hard Delete Product',
          description: 'Test',
          hsn_code: '12345678',
          manufacturer: 'Test',
          pack_size: '100g',
          unit_of_measure: 'bottle',
          base_price: 500.0,
          gst_rate: 18.0,
          category_id: testCategoryId,
          stock_quantity: 100,
          low_stock_threshold: 20,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .delete(`/api/admin/products/${product!.id}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.soft_delete).toBe(false);
      expect(res.body.message).toContain('deleted');

      // Verify product is deleted
      const deletedProduct = await db
        .selectFrom('products')
        .where('id', '=', product!.id)
        .selectAll()
        .executeTakeFirst();

      expect(deletedProduct).toBeUndefined();
    });
  });

  describe('GET /api/admin/inventory/low-stock', () => {
    it('should return low stock products', async () => {
      // Create a low stock product
      const lowStockProduct = await db
        .insertInto('products')
        .values({
          sku: 'TEST-LOW-STOCK',
          name: 'Low Stock Product',
          description: 'Test',
          hsn_code: '12345678',
          manufacturer: 'Test',
          pack_size: '100g',
          unit_of_measure: 'bottle',
          base_price: 500.0,
          gst_rate: 18.0,
          category_id: testCategoryId,
          stock_quantity: 5,
          low_stock_threshold: 20,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .get('/api/admin/inventory/low-stock')
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('products');
      expect(res.body).toHaveProperty('count');
      expect(Array.isArray(res.body.products)).toBe(true);

      const foundProduct = res.body.products.find(
        (p: any) => p.id === lowStockProduct!.id
      );
      expect(foundProduct).toBeDefined();
      expect(foundProduct.stock_quantity).toBeLessThanOrEqual(
        foundProduct.low_stock_threshold
      );

      // Cleanup
      await db.deleteFrom('products').where('id', '=', lowStockProduct!.id).execute();
    });
  });

  describe('GET /api/admin/inventory/out-of-stock', () => {
    it('should return out of stock products', async () => {
      // Create an out of stock product
      const outOfStockProduct = await db
        .insertInto('products')
        .values({
          sku: 'TEST-OUT-OF-STOCK',
          name: 'Out of Stock Product',
          description: 'Test',
          hsn_code: '12345678',
          manufacturer: 'Test',
          pack_size: '100g',
          unit_of_measure: 'bottle',
          base_price: 500.0,
          gst_rate: 18.0,
          category_id: testCategoryId,
          stock_quantity: 0,
          low_stock_threshold: 20,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .get('/api/admin/inventory/out-of-stock')
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('products');
      expect(res.body).toHaveProperty('count');

      const foundProduct = res.body.products.find(
        (p: any) => p.id === outOfStockProduct!.id
      );
      expect(foundProduct).toBeDefined();
      expect(foundProduct.stock_quantity).toBe(0);

      // Cleanup
      await db.deleteFrom('products').where('id', '=', outOfStockProduct!.id).execute();
    });
  });
});
