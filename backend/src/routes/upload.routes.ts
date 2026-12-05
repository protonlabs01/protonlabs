import { Router } from 'express';
import { uploadPaymentProof, uploadProductImage } from '../controllers/upload.controller';

const router = Router();

// All routes require authentication (checked in controllers)
router.post('/payment-proof', uploadPaymentProof);
router.post('/product-image', uploadProductImage);

export default router;
