import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  getRazorpayConfig,
  capturePaymentHandler,
  refundPaymentHandler,
} from '../controllers/payment.controller.js';

const router = Router();

// Get Razorpay configuration (key_id for frontend)
router.get('/config', getRazorpayConfig);

// Create a new Razorpay order
router.post('/create-order', createOrder);

// Verify payment signature
router.post('/verify-payment', verifyPayment);

// Capture an authorized payment
router.post('/capture', capturePaymentHandler);

// Refund a payment
router.post('/refund', refundPaymentHandler);

export default router;
