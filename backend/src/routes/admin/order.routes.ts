import { Router } from 'express';
import {
  listOrders,
  getOrderDetails,
  updateOrderStatus,
  cancelOrder,
  getCreditReviewOrders,
  approveCreditOrder,
} from '../../controllers/admin/order.controller.js';

const router = Router();

// All admin order routes require authentication (checked via session middleware)
router.get('/', listOrders);
router.get('/credit-review', getCreditReviewOrders);
router.get('/:id', getOrderDetails);
router.patch('/:id/status', updateOrderStatus);
router.post('/:id/cancel', cancelOrder);
router.post('/:id/approve-credit', approveCreditOrder);

export default router;
