import { Request, Response } from 'express';
import { db } from '../../db/connection.js';
import { z } from 'zod';

const testimonialSchema = z.object({
  customer_name: z.string().min(1).max(255),
  company_name: z.string().min(1).max(255),
  role: z.string().max(255).optional(),
  testimonial_text: z.string().min(10),
  rating: z.number().int().min(1).max(5).default(5),
  photo_url: z.string().url().optional().or(z.literal('')),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

/**
 * GET /api/admin/testimonials
 * List all testimonials
 */
export async function listTestimonials(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    // Verify admin
    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const testimonials = await db
      .selectFrom('testimonials')
      .selectAll()
      .orderBy('display_order', 'asc')
      .orderBy('created_at', 'desc')
      .execute();

    return res.json({ testimonials });
  } catch (error: any) {
    console.error('List testimonials error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to list testimonials' },
    });
  }
}

/**
 * GET /api/admin/testimonials/:id
 * Get single testimonial
 */
export async function getTestimonial(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const testimonialId = parseInt(req.params.id);
    const testimonial = await db
      .selectFrom('testimonials')
      .selectAll()
      .where('id', '=', testimonialId)
      .executeTakeFirst();

    if (!testimonial) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Testimonial not found' },
      });
    }

    return res.json(testimonial);
  } catch (error: any) {
    console.error('Get testimonial error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get testimonial' },
    });
  }
}

/**
 * POST /api/admin/testimonials
 * Create new testimonial
 */
export async function createTestimonial(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    // Validate input
    const validation = testimonialSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const data = validation.data;

    const testimonial = await db
      .insertInto('testimonials')
      .values({
        customer_name: data.customer_name,
        company_name: data.company_name,
        role: data.role || null,
        testimonial_text: data.testimonial_text,
        rating: data.rating,
        photo_url: data.photo_url || null,
        is_featured: data.is_featured,
        is_active: data.is_active,
        display_order: data.display_order,
      })
      .returningAll()
      .executeTakeFirst();

    return res.status(201).json(testimonial);
  } catch (error: any) {
    console.error('Create testimonial error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to create testimonial' },
    });
  }
}

/**
 * PUT /api/admin/testimonials/:id
 * Update testimonial
 */
export async function updateTestimonial(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const testimonialId = parseInt(req.params.id);

    // Validate input
    const validation = testimonialSchema.partial().safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: validation.error.errors },
      });
    }

    const data = validation.data;

    const testimonial = await db
      .updateTable('testimonials')
      .set({
        ...data,
        photo_url: data.photo_url === '' ? null : data.photo_url,
        updated_at: new Date().toISOString(),
      })
      .where('id', '=', testimonialId)
      .returningAll()
      .executeTakeFirst();

    if (!testimonial) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Testimonial not found' },
      });
    }

    return res.json(testimonial);
  } catch (error: any) {
    console.error('Update testimonial error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update testimonial' },
    });
  }
}

/**
 * DELETE /api/admin/testimonials/:id
 * Delete testimonial
 */
export async function deleteTestimonial(req: Request, res: Response) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
    }

    const user = await db
      .selectFrom('users')
      .select(['role'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } });
    }

    const testimonialId = parseInt(req.params.id);

    const deleted = await db
      .deleteFrom('testimonials')
      .where('id', '=', testimonialId)
      .executeTakeFirst();

    if (deleted.numDeletedRows === 0n) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Testimonial not found' },
      });
    }

    return res.json({ message: 'Testimonial deleted successfully' });
  } catch (error: any) {
    console.error('Delete testimonial error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to delete testimonial' },
    });
  }
}
