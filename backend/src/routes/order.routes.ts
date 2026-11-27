import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  getOrders,
  getOrderDetails,
} from '../controllers/order.controller.js';

const router = Router();

// All order routes require authentication (checked in controllers)
router.post('/', createOrder);
router.post('/verify-payment', verifyPayment);
router.get('/', getOrders);
router.get('/:id', getOrderDetails);

export default router;
