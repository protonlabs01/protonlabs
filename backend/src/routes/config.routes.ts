import { Router } from 'express';
import { getRazorpayConfig, getEnvironmentConfig } from '../controllers/config.controller.js';

const router = Router();

router.get('/razorpay', getRazorpayConfig);
router.get('/environment', getEnvironmentConfig);

export default router;
