import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { db } from '../db/connection.js';
import { hashPassword } from '../utils/password.js';

describe('Admin Category Management', () => {
  let adminSessionCookie: string;
  let testCategoryId: number;

  beforeAll(async () => {
    // Create test admin user
    const hashedPassword = await hashPassword('password123');
    await db
      .insertInto('users')
      .values({
        email: 'catadmin@test.com',
        password_hash: hashedPassword,
        role: 'admin',
        is_active: true,
      })
      .onConflict((oc) => oc.column('email').doNothing())
      .execute();

    // Login as admin
    const loginRes = await request(app).post('/api/auth/login/admin').send({
      email: 'catadmin@test.com',
      password: 'password123',
    });

    if (loginRes.status !== 200 || !loginRes.headers['set-cookie']) {
      throw new Error(`Admin login failed: ${loginRes.status} ${JSON.stringify(loginRes.body)}`);
    }

    adminSessionCookie = loginRes.headers['set-cookie'][0];
  });

  afterAll(async () => {
    // Cleanup
    if (testCategoryId) {
      await db.deleteFrom('categories').where('id', '=', testCategoryId).execute();
    }
    await db.deleteFrom('users').where('email', '=', 'catadmin@test.com').execute();
  });

  describe('POST /api/admin/categories', () => {
    it('should create a new category', async () => {
      const categoryData = {
        name: 'Admin Test Category',
        slug: 'admin-test-category',
        display_order: 1,
      };

      const res = await request(app)
        .post('/api/admin/categories')
        .set('Cookie', adminSessionCookie)
        .send(categoryData);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.name).toBe(categoryData.name);
      expect(res.body.slug).toBe(categoryData.slug);
      expect(res.body.display_order).toBe(categoryData.display_order);

      testCategoryId = res.body.id;
    });

    it('should create a subcategory', async () => {
      const subcategoryData = {
        name: 'Admin Test Subcategory',
        slug: 'admin-test-subcategory',
        parent_id: testCategoryId,
        display_order: 1,
      };

      const res = await request(app)
        .post('/api/admin/categories')
        .set('Cookie', adminSessionCookie)
        .send(subcategoryData);

      expect(res.status).toBe(201);
      expect(res.body.parent_id).toBe(testCategoryId);

      // Cleanup subcategory
      await db.deleteFrom('categories').where('id', '=', res.body.id).execute();
    });

    it('should reject duplicate slug', async () => {
      const categoryData = {
        name: 'Duplicate Slug Category',
        slug: 'admin-test-category',
      };

      const res = await request(app)
        .post('/api/admin/categories')
        .set('Cookie', adminSessionCookie)
        .send(categoryData);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('Slug already exists');
    });

    it('should reject invalid parent category', async () => {
      const categoryData = {
        name: 'Invalid Parent Category',
        slug: 'invalid-parent',
        parent_id: 99999,
      };

      const res = await request(app)
        .post('/api/admin/categories')
        .set('Cookie', adminSessionCookie)
        .send(categoryData);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('Parent category does not exist');
    });

    it('should require authentication', async () => {
      const res = await request(app).post('/api/admin/categories').send({
        name: 'Unauth Category',
        slug: 'unauth',
      });

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/admin/categories/:id', () => {
    it('should update category', async () => {
      const updateData = {
        name: 'Updated Category Name',
        display_order: 5,
      };

      const res = await request(app)
        .patch(`/api/admin/categories/${testCategoryId}`)
        .set('Cookie', adminSessionCookie)
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.name).toBe(updateData.name);
      expect(res.body.display_order).toBe(updateData.display_order);
    });

    it('should reject circular reference', async () => {
      // Create a child category
      const child = await db
        .insertInto('categories')
        .values({
          name: 'Child Category',
          slug: 'child-category',
          parent_id: testCategoryId,
        })
        .returningAll()
        .executeTakeFirst();

      // Try to make parent a child of child (circular reference)
      const res = await request(app)
        .patch(`/api/admin/categories/${testCategoryId}`)
        .set('Cookie', adminSessionCookie)
        .send({ parent_id: child!.id });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('circular reference');

      // Cleanup
      await db.deleteFrom('categories').where('id', '=', child!.id).execute();
    });

    it('should reject updating to duplicate slug', async () => {
      // Create another category
      const category2 = await db
        .insertInto('categories')
        .values({
          name: 'Another Category',
          slug: 'another-category',
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .patch(`/api/admin/categories/${category2!.id}`)
        .set('Cookie', adminSessionCookie)
        .send({ slug: 'admin-test-category' });

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('Slug already exists');

      // Cleanup
      await db.deleteFrom('categories').where('id', '=', category2!.id).execute();
    });

    it('should return 404 for non-existent category', async () => {
      const res = await request(app)
        .patch('/api/admin/categories/99999')
        .set('Cookie', adminSessionCookie)
        .send({ name: 'Updated' });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/admin/categories/:id', () => {
    it('should reject deleting category with products', async () => {
      // Create a product in this category
      const product = await db
        .insertInto('products')
        .values({
          sku: 'TEST-CAT-PRODUCT',
          name: 'Category Test Product',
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
        .delete(`/api/admin/categories/${testCategoryId}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('Cannot delete category with products');

      // Cleanup
      await db.deleteFrom('products').where('id', '=', product!.id).execute();
    });

    it('should reject deleting category with subcategories', async () => {
      // Create a subcategory
      const subcategory = await db
        .insertInto('categories')
        .values({
          name: 'Delete Test Subcategory',
          slug: 'delete-test-subcategory',
          parent_id: testCategoryId,
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .delete(`/api/admin/categories/${testCategoryId}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(400);
      expect(res.body.error.message).toContain('Cannot delete category with subcategories');

      // Cleanup
      await db.deleteFrom('categories').where('id', '=', subcategory!.id).execute();
    });

    it('should delete empty category', async () => {
      // Create a category without products or subcategories
      const emptyCategory = await db
        .insertInto('categories')
        .values({
          name: 'Empty Category',
          slug: 'empty-category',
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .delete(`/api/admin/categories/${emptyCategory!.id}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted successfully');

      // Verify category is deleted
      const deletedCategory = await db
        .selectFrom('categories')
        .where('id', '=', emptyCategory!.id)
        .selectAll()
        .executeTakeFirst();

      expect(deletedCategory).toBeUndefined();
    });

    it('should return 404 for non-existent category', async () => {
      const res = await request(app)
        .delete('/api/admin/categories/99999')
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(404);
    });
  });
});
