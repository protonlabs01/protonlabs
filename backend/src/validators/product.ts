import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().min(1, 'SKU is required').max(100),
  name: z.string().min(1, 'Product name is required').max(255),
  description: z.string().min(1, 'Description is required'),
  hsn_code: z.string().min(1, 'HSN code is required').max(20),
  manufacturer: z.string().min(1, 'Manufacturer is required').max(255),
  pack_size: z.string().min(1, 'Pack size is required').max(50),
  unit_of_measure: z.string().min(1, 'Unit of measure is required').max(20),
  base_price: z.number().positive('Base price must be positive'),
  gst_rate: z.number().min(0).max(100, 'GST rate must be between 0 and 100'),
  category_id: z.number().int().positive('Valid category is required'),
  image_url: z.string().url().optional().nullable(),
  specifications: z.string().optional().nullable(),
  stock_quantity: z.number().int().min(0, 'Stock quantity cannot be negative').default(0),
  low_stock_threshold: z.number().int().min(0, 'Low stock threshold cannot be negative').default(10),
  is_active: z.boolean().default(true),
});

export const updateProductSchema = z.object({
  sku: z.string().min(1).max(100).optional(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().min(1).optional(),
  hsn_code: z.string().min(1).max(20).optional(),
  manufacturer: z.string().min(1).max(255).optional(),
  pack_size: z.string().min(1).max(50).optional(),
  unit_of_measure: z.string().min(1).max(20).optional(),
  base_price: z.number().positive().optional(),
  gst_rate: z.number().min(0).max(100).optional(),
  category_id: z.number().int().positive().optional(),
  image_url: z.string().url().optional().nullable(),
  specifications: z.string().optional().nullable(),
  stock_quantity: z.number().int().min(0).optional(),
  low_stock_threshold: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(255),
  slug: z.string().min(1, 'Slug is required').max(255),
  parent_id: z.number().int().positive().optional().nullable(),
  display_order: z.number().int().min(0).default(0),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).max(255).optional(),
  slug: z.string().min(1).max(255).optional(),
  parent_id: z.number().int().positive().optional().nullable(),
  display_order: z.number().int().min(0).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
