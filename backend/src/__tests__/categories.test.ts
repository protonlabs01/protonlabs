import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { db } from '../db/connection.js';

describe('Category API', () => {
  let testCategoryId: number;

  beforeAll(async () => {
    // Get a test category
    const category = await db
      .selectFrom('categories')
      .selectAll()
      .executeTakeFirst();
    testCategoryId = category?.id || 1;
  });

  describe('GET /api/categories', () => {
    it('should return all categories', async () => {
      const response = await request(app).get('/api/categories');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('categories');
      expect(response.body).toHaveProperty('total');
      expect(Array.isArray(response.body.categories)).toBe(true);
    });

    it('should return hierarchical structure', async () => {
      const response = await request(app).get('/api/categories');

      expect(response.status).toBe(200);
      response.body.categories.forEach((category: any) => {
        expect(category).toHaveProperty('id');
        expect(category).toHaveProperty('name');
        expect(category).toHaveProperty('slug');
        expect(category).toHaveProperty('parent_id');
        expect(category).toHaveProperty('subcategories');
        expect(Array.isArray(category.subcategories)).toBe(true);
      });
    });

    it('should only return root categories at top level', async () => {
      const response = await request(app).get('/api/categories');

      expect(response.status).toBe(200);
      response.body.categories.forEach((category: any) => {
        expect(category.parent_id).toBeNull();
      });
    });

    it('should include subcategories correctly', async () => {
      // Create a parent and child category for testing
      const parentCat = await db
        .insertInto('categories')
        .values({
          name: 'Test Parent Category',
          slug: 'test-parent-category',
          parent_id: null,
        })
        .returningAll()
        .executeTakeFirst();

      const childCat = await db
        .insertInto('categories')
        .values({
          name: 'Test Child Category',
          slug: 'test-child-category',
          parent_id: parentCat!.id,
        })
        .returningAll()
        .executeTakeFirst();

      const response = await request(app).get('/api/categories');

      expect(response.status).toBe(200);

      const testParent = response.body.categories.find(
        (c: any) => c.id === parentCat?.id
      );

      if (testParent) {
        expect(testParent.subcategories.length).toBeGreaterThan(0);
        const testChild = testParent.subcategories.find(
          (c: any) => c.id === childCat?.id
        );
        expect(testChild).toBeDefined();
      }

      // Cleanup
      if (childCat) {
        await db.deleteFrom('categories').where('id', '=', childCat.id).execute();
      }
      if (parentCat) {
        await db.deleteFrom('categories').where('id', '=', parentCat.id).execute();
      }
    });

    it('should return correct total count', async () => {
      const response = await request(app).get('/api/categories');

      expect(response.status).toBe(200);
      expect(response.body.total).toBe(response.body.categories.length);
    });
  });

  describe('GET /api/categories/:id', () => {
    it('should return category details', async () => {
      const response = await request(app).get(`/api/categories/${testCategoryId}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', testCategoryId);
      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('slug');
      expect(response.body).toHaveProperty('parent_id');
      expect(response.body).toHaveProperty('subcategories');
    });

    it('should include subcategories', async () => {
      const response = await request(app).get(`/api/categories/${testCategoryId}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.subcategories)).toBe(true);
    });

    it('should return 404 for non-existent category', async () => {
      const response = await request(app).get('/api/categories/999999');

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should sort subcategories by name', async () => {
      // Create a parent with multiple children
      const parentCat = await db
        .insertInto('categories')
        .values({
          name: 'Test Sorted Parent',
          slug: 'test-sorted-parent',
          parent_id: null,
        })
        .returningAll()
        .executeTakeFirst();

      await db
        .insertInto('categories')
        .values([
          {
            name: 'C Child',
            slug: 'c-child',
            parent_id: parentCat!.id,
          },
          {
            name: 'A Child',
            slug: 'a-child',
            parent_id: parentCat!.id,
          },
          {
            name: 'B Child',
            slug: 'b-child',
            parent_id: parentCat!.id,
          },
        ])
        .execute();

      const response = await request(app).get(`/api/categories/${parentCat?.id}`);

      expect(response.status).toBe(200);
      expect(response.body.subcategories.length).toBe(3);
      expect(response.body.subcategories[0].name).toBe('A Child');
      expect(response.body.subcategories[1].name).toBe('B Child');
      expect(response.body.subcategories[2].name).toBe('C Child');

      // Cleanup
      await db
        .deleteFrom('categories')
        .where('parent_id', '=', parentCat!.id)
        .execute();
      await db
        .deleteFrom('categories')
        .where('id', '=', parentCat!.id)
        .execute();
    });
  });
});
