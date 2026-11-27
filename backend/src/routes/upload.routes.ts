import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { uploadPaymentProof } from '../controllers/upload.controller';

const router = Router();

// All routes require authentication
router.use(requireAuth);

router.post('/payment-proof', uploadPaymentProof);

export default router;
