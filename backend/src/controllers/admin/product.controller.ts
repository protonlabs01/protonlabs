import { Request, Response } from 'express';
import { sql } from 'kysely';
import { db } from '../../db/connection.js';
import {
  createProductSchema,
  updateProductSchema,
  createCategorySchema,
  updateCategorySchema,
} from '../../validators/product.js';

export async function createProduct(req: Request, res: Response) {
  try {
    const validatedData = createProductSchema.parse(req.body);

    // Check if SKU already exists
    const existingSku = await db
      .selectFrom('products')
      .where('sku', '=', validatedData.sku)
      .selectAll()
      .executeTakeFirst();

    if (existingSku) {
      return res.status(409).json({
        error: {
          code: 'SKU_EXISTS',
          message: 'Product with this SKU already exists',
        },
      });
    }

    // Check if category exists
    const category = await db
      .selectFrom('categories')
      .where('id', '=', validatedData.category_id)
      .selectAll()
      .executeTakeFirst();

    if (!category) {
      return res.status(400).json({
        error: {
          code: 'INVALID_CATEGORY',
          message: 'Category does not exist',
        },
      });
    }

    const product = await db
      .insertInto('products')
      .values(validatedData)
      .returningAll()
      .executeTakeFirstOrThrow();

    return res.status(201).json(product);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Create product error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to create product',
      },
    });
  }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const validatedData = updateProductSchema.parse(req.body);

    // Check if product exists
    const existingProduct = await db
      .selectFrom('products')
      .where('id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (!existingProduct) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Product not found',
        },
      });
    }

    // Check if SKU is being changed and if it already exists
    if (validatedData.sku && validatedData.sku !== existingProduct.sku) {
      const existingSku = await db
        .selectFrom('products')
        .where('sku', '=', validatedData.sku)
        .where('id', '!=', parseInt(id))
        .selectAll()
        .executeTakeFirst();

      if (existingSku) {
        return res.status(409).json({
          error: {
            code: 'SKU_EXISTS',
            message: 'Product with this SKU already exists',
          },
        });
      }
    }

    // Check if category exists if being updated
    if (validatedData.category_id) {
      const category = await db
        .selectFrom('categories')
        .where('id', '=', validatedData.category_id)
        .selectAll()
        .executeTakeFirst();

      if (!category) {
        return res.status(400).json({
          error: {
            code: 'INVALID_CATEGORY',
            message: 'Category does not exist',
          },
        });
      }
    }

    const updatedProduct = await db
      .updateTable('products')
      .set({ ...validatedData, updated_at: sql`now()` })
      .where('id', '=', parseInt(id))
      .returningAll()
      .executeTakeFirstOrThrow();

    return res.status(200).json(updatedProduct);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Update product error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to update product',
      },
    });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Check if product exists
    const product = await db
      .selectFrom('products')
      .where('id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (!product) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Product not found',
        },
      });
    }

    // Check if product has been ordered
    const hasOrders = await db
      .selectFrom('order_items')
      .where('product_id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (hasOrders) {
      // Soft delete - mark as inactive
      await db
        .updateTable('products')
        .set({ is_active: false, updated_at: sql`now()` })
        .where('id', '=', parseInt(id))
        .execute();

      return res.status(200).json({
        message: 'Product deactivated (has order history)',
        soft_delete: true,
      });
    } else {
      // Hard delete - remove from database
      await db.deleteFrom('products').where('id', '=', parseInt(id)).execute();

      return res.status(200).json({
        message: 'Product deleted',
        soft_delete: false,
      });
    }
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete product',
      },
    });
  }
}

export async function getLowStockProducts(req: Request, res: Response) {
  try {
    const products = await db
      .selectFrom('products')
      .selectAll()
      .where('is_active', '=', true)
      .where((eb) =>
        eb('stock_quantity', '<=', eb.ref('low_stock_threshold'))
      )
      .where('stock_quantity', '>', 0)
      .orderBy('stock_quantity', 'asc')
      .execute();

    return res.status(200).json({
      products,
      count: products.length,
    });
  } catch (error) {
    console.error('Get low stock products error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch low stock products',
      },
    });
  }
}

export async function getOutOfStockProducts(req: Request, res: Response) {
  try {
    const products = await db
      .selectFrom('products')
      .selectAll()
      .where('is_active', '=', true)
      .where('stock_quantity', '=', 0)
      .orderBy('name', 'asc')
      .execute();

    return res.status(200).json({
      products,
      count: products.length,
    });
  } catch (error) {
    console.error('Get out of stock products error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch out of stock products',
      },
    });
  }
}

// Category Management
export async function createCategory(req: Request, res: Response) {
  try {
    const validatedData = createCategorySchema.parse(req.body);

    // Check if slug already exists
    const existingSlug = await db
      .selectFrom('categories')
      .where('slug', '=', validatedData.slug)
      .selectAll()
      .executeTakeFirst();

    if (existingSlug) {
      return res.status(409).json({
        error: {
          code: 'SLUG_EXISTS',
          message: 'Category with this slug already exists',
        },
      });
    }

    // Check if parent category exists
    if (validatedData.parent_id) {
      const parentCategory = await db
        .selectFrom('categories')
        .where('id', '=', validatedData.parent_id)
        .selectAll()
        .executeTakeFirst();

      if (!parentCategory) {
        return res.status(400).json({
          error: {
            code: 'INVALID_PARENT',
            message: 'Parent category does not exist',
          },
        });
      }
    }

    const category = await db
      .insertInto('categories')
      .values(validatedData)
      .returningAll()
      .executeTakeFirstOrThrow();

    return res.status(201).json(category);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Create category error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to create category',
      },
    });
  }
}

export async function updateCategory(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const validatedData = updateCategorySchema.parse(req.body);

    // Check if category exists
    const existingCategory = await db
      .selectFrom('categories')
      .where('id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (!existingCategory) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Category not found',
        },
      });
    }

    // Check if slug is being changed and if it already exists
    if (validatedData.slug && validatedData.slug !== existingCategory.slug) {
      const existingSlug = await db
        .selectFrom('categories')
        .where('slug', '=', validatedData.slug)
        .where('id', '!=', parseInt(id))
        .selectAll()
        .executeTakeFirst();

      if (existingSlug) {
        return res.status(409).json({
          error: {
            code: 'SLUG_EXISTS',
            message: 'Category with this slug already exists',
          },
        });
      }
    }

    // Check if parent exists if being updated
    if (validatedData.parent_id) {
      const parentCategory = await db
        .selectFrom('categories')
        .where('id', '=', validatedData.parent_id)
        .selectAll()
        .executeTakeFirst();

      if (!parentCategory) {
        return res.status(400).json({
          error: {
            code: 'INVALID_PARENT',
            message: 'Parent category does not exist',
          },
        });
      }

      // Prevent circular reference
      if (validatedData.parent_id === parseInt(id)) {
        return res.status(400).json({
          error: {
            code: 'CIRCULAR_REFERENCE',
            message: 'Category cannot be its own parent',
          },
        });
      }
    }

    const updatedCategory = await db
      .updateTable('categories')
      .set({ ...validatedData, updated_at: sql`now()` })
      .where('id', '=', parseInt(id))
      .returningAll()
      .executeTakeFirstOrThrow();

    return res.status(200).json(updatedCategory);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: error.errors,
        },
      });
    }

    console.error('Update category error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to update category',
      },
    });
  }
}

export async function deleteCategory(req: Request, res: Response) {
  try {
    const { id } = req.params;

    // Check if category exists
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

    // Check if category has products
    const hasProducts = await db
      .selectFrom('products')
      .where('category_id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (hasProducts) {
      return res.status(400).json({
        error: {
          code: 'CATEGORY_HAS_PRODUCTS',
          message: 'Cannot delete category with existing products',
        },
      });
    }

    // Check if category has subcategories
    const hasSubcategories = await db
      .selectFrom('categories')
      .where('parent_id', '=', parseInt(id))
      .selectAll()
      .executeTakeFirst();

    if (hasSubcategories) {
      return res.status(400).json({
        error: {
          code: 'CATEGORY_HAS_SUBCATEGORIES',
          message: 'Cannot delete category with subcategories',
        },
      });
    }

    await db.deleteFrom('categories').where('id', '=', parseInt(id)).execute();

    return res.status(200).json({
      message: 'Category deleted',
    });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to delete category',
      },
    });
  }
}
