import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { db } from '../db/connection.js';

describe('Product API', () => {
  let testProductId: number;
  let testCategoryId: number;

  beforeAll(async () => {
    // Get a test category
    const category = await db
      .selectFrom('categories')
      .selectAll()
      .executeTakeFirst();
    testCategoryId = category?.id || 1;

    // Get a test product
    const product = await db
      .selectFrom('products')
      .selectAll()
      .executeTakeFirst();
    testProductId = product?.id || 1;
  });

  describe('GET /api/products', () => {
    it('should return paginated products', async () => {
      const response = await request(app).get('/api/products');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('products');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.products)).toBe(true);
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('limit');
      expect(response.body.pagination).toHaveProperty('total');
      expect(response.body.pagination).toHaveProperty('totalPages');
      expect(response.body.pagination).toHaveProperty('hasNext');
      expect(response.body.pagination).toHaveProperty('hasPrev');
    });

    it('should respect page parameter', async () => {
      const response = await request(app).get('/api/products?page=1&limit=5');

      expect(response.status).toBe(200);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(5);
      expect(response.body.products.length).toBeLessThanOrEqual(5);
    });

    it('should respect limit parameter', async () => {
      const response = await request(app).get('/api/products?limit=3');

      expect(response.status).toBe(200);
      expect(response.body.products.length).toBeLessThanOrEqual(3);
    });

    it('should filter by category', async () => {
      const response = await request(app).get(
        `/api/products?categoryId=${testCategoryId}`
      );

      expect(response.status).toBe(200);
      response.body.products.forEach((product: any) => {
        expect(product.category_id).toBe(testCategoryId);
      });
    });

    it('should include calculated fields', async () => {
      const response = await request(app).get('/api/products');

      expect(response.status).toBe(200);
      if (response.body.products.length > 0) {
        const product = response.body.products[0];
        expect(product).toHaveProperty('price_with_gst');
        expect(product).toHaveProperty('in_stock');
        expect(product).toHaveProperty('low_stock');
        expect(product).toHaveProperty('category_name');
      }
    });

    it('should calculate GST correctly', async () => {
      const response = await request(app).get('/api/products');

      expect(response.status).toBe(200);
      if (response.body.products.length > 0) {
        const product = response.body.products[0];
        const basePrice = Number(product.base_price);
        const gstRate = Number(product.gst_rate);
        const expectedPrice = basePrice * (1 + gstRate / 100);
        expect(product.price_with_gst).toBeCloseTo(expectedPrice, 2);
      }
    });

    it('should return only active products', async () => {
      const response = await request(app).get('/api/products');

      expect(response.status).toBe(200);
      response.body.products.forEach((product: any) => {
        expect(product.is_active).toBe(true);
      });
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return product details', async () => {
      const response = await request(app).get(`/api/products/${testProductId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', testProductId);
      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('description');
      expect(response.body).toHaveProperty('hsn_code');
      expect(response.body).toHaveProperty('manufacturer');
      expect(response.body).toHaveProperty('pack_size');
      expect(response.body).toHaveProperty('unit_of_measure');
      expect(response.body).toHaveProperty('base_price');
      expect(response.body).toHaveProperty('gst_rate');
      expect(response.body).toHaveProperty('stock_quantity');
    });

    it('should include calculated fields', async () => {
      const response = await request(app).get(`/api/products/${testProductId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('price_with_gst');
      expect(response.body).toHaveProperty('gst_amount');
      expect(response.body).toHaveProperty('in_stock');
      expect(response.body).toHaveProperty('low_stock');
      expect(response.body).toHaveProperty('category_name');
    });

    it('should calculate pricing correctly', async () => {
      const response = await request(app).get(`/api/products/${testProductId}`);

      expect(response.status).toBe(200);
      const basePrice = response.body.base_price;
      const gstRate = response.body.gst_rate;
      const expectedGstAmount = basePrice * (gstRate / 100);
      const expectedPriceWithGst = basePrice + expectedGstAmount;

      expect(response.body.gst_amount).toBeCloseTo(expectedGstAmount, 2);
      expect(response.body.price_with_gst).toBeCloseTo(expectedPriceWithGst, 2);
    });

    it('should determine stock status correctly', async () => {
      const response = await request(app).get(`/api/products/${testProductId}`);

      expect(response.status).toBe(200);
      expect(typeof response.body.in_stock).toBe('boolean');
      expect(typeof response.body.low_stock).toBe('boolean');

      if (response.body.stock_quantity === 0) {
        expect(response.body.in_stock).toBe(false);
      } else {
        expect(response.body.in_stock).toBe(true);
      }

      if (response.body.stock_quantity <= response.body.low_stock_threshold) {
        expect(response.body.low_stock).toBe(true);
      }
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app).get('/api/products/999999');

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should return 404 for inactive product', async () => {
      // Create an inactive product for testing
      const inactiveProduct = await db
        .insertInto('products')
        .values({
          sku: 'TEST_INACTIVE',
          name: 'Inactive Test Product',
          description: 'Test product',
          hsn_code: '12345678',
          manufacturer: 'Test',
          pack_size: '1 unit',
          unit_of_measure: 'piece',
          base_price: 100,
          gst_rate: 18,
          category_id: testCategoryId,
          stock_quantity: 10,
          low_stock_threshold: 5,
          is_active: false,
        })
        .returningAll()
        .executeTakeFirst();

      const response = await request(app).get(`/api/products/${inactiveProduct?.id}`);

      expect(response.status).toBe(404);

      // Cleanup
      if (inactiveProduct) {
        await db
          .deleteFrom('products')
          .where('id', '=', inactiveProduct.id)
          .execute();
      }
    });
  });
});
