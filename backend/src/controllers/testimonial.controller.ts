import { Request, Response } from 'express';
import { db } from '../db/connection.js';

/**
 * GET /api/testimonials
 * Get active testimonials for public display
 */
export async function getPublicTestimonials(req: Request, res: Response) {
  try {
    const featured = req.query.featured === 'true';

    let query = db
      .selectFrom('testimonials')
      .select([
        'id',
        'customer_name',
        'company_name',
        'role',
        'testimonial_text',
        'rating',
        'photo_url',
        'is_featured',
        'created_at',
      ])
      .where('is_active', '=', true)
      .orderBy('display_order', 'asc')
      .orderBy('created_at', 'desc');

    if (featured) {
      query = query.where('is_featured', '=', true);
    }

    const testimonials = await query.execute();

    return res.json({ testimonials });
  } catch (error: any) {
    console.error('Get public testimonials error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get testimonials' },
    });
  }
}
