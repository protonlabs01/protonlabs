import { Request, Response } from 'express';
import { db } from '../db/connection.js';

export async function listCategories(req: Request, res: Response) {
  try {
    const categories = await db
      .selectFrom('categories')
      .selectAll()
      .orderBy('parent_id', 'asc')
      .orderBy('name', 'asc')
      .execute();

    const categoryMap = new Map();
    const rootCategories: any[] = [];

    categories.forEach((category) => {
      categoryMap.set(category.id, {
        ...category,
        subcategories: [],
      });
    });

    categories.forEach((category) => {
      if (category.parent_id === null) {
        rootCategories.push(categoryMap.get(category.id));
      } else {
        const parent = categoryMap.get(category.parent_id);
        if (parent) {
          parent.subcategories.push(categoryMap.get(category.id));
        }
      }
    });

    return res.status(200).json({
      categories: rootCategories,
      total: rootCategories.length,
    });
  } catch (error) {
    console.error('List categories error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch categories',
      },
    });
  }
}

export async function getCategoryById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const category = await db
      .selectFrom('categories')
      .where('id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (!category) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Category not found',
        },
      });
    }

    const subcategories = await db
      .selectFrom('categories')
      .where('parent_id', '=', category.id)
      .selectAll()
      .orderBy('name', 'asc')
      .execute();

    return res.status(200).json({
      ...category,
      subcategories,
    });
  } catch (error) {
    console.error('Get category error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch category',
      },
    });
  }
}
