import { Request, Response } from 'express';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const uploadSchema = z.object({
  file: z.string(), // base64 encoded file
  filename: z.string(),
  mimeType: z.string().refine((type) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    return allowed.includes(type);
  }, {
    message: 'Only JPG, PNG, and PDF files are allowed',
  }),
});

/**
 * Upload payment proof
 * POST /api/upload/payment-proof
 */
export async function uploadPaymentProof(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate request
    const data = uploadSchema.parse(req.body);

    // Decode base64
    const buffer = Buffer.from(data.file, 'base64');

    // Check file size (max 5MB)
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'File size must be less than 5MB' });
    }

    // Generate unique filename
    const hash = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(data.filename);
    const filename = `payment-proof-${hash}${ext}`;

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'uploads', 'payment-proofs');
    await fs.mkdir(uploadsDir, { recursive: true });

    // Save file
    const filepath = path.join(uploadsDir, filename);
    await fs.writeFile(filepath, buffer);

    // Return URL (relative path)
    const url = `/uploads/payment-proofs/${filename}`;

    res.json({ url, message: 'File uploaded successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
}

/**
 * Upload product image
 * POST /api/upload/product-image
 */
export async function uploadProductImage(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    const userRole = req.session.userRole;

    if (!userId || userRole !== 'admin') {
      return res.status(401).json({ error: 'Unauthorized - Admin access required' });
    }

    // Validate request (only images for products)
    const imageSchema = z.object({
      file: z.string(), // base64 encoded file
      filename: z.string(),
      mimeType: z.string().refine((type) => {
        const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
        return allowed.includes(type);
      }, {
        message: 'Only JPG, PNG, and WebP images are allowed',
      }),
    });

    const data = imageSchema.parse(req.body);

    // Decode base64
    const buffer = Buffer.from(data.file, 'base64');

    // Check file size (max 2MB for images)
    if (buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image size must be less than 2MB' });
    }

    // Generate unique filename
    const hash = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(data.filename);
    const filename = `product-${hash}${ext}`;

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'uploads', 'products');
    await fs.mkdir(uploadsDir, { recursive: true });

    // Save file
    const filepath = path.join(uploadsDir, filename);
    await fs.writeFile(filepath, buffer);

    // Return URL (relative path)
    const url = `/uploads/products/${filename}`;

    res.json({ url, message: 'Image uploaded successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
}
