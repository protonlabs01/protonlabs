import { Router } from 'express';
import { uploadPaymentProof } from '../controllers/upload.controller';

const router = Router();

// All routes require authentication (checked in controllers)
router.post('/payment-proof', uploadPaymentProof);

export default router;
