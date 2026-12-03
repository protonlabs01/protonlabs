import { Router } from 'express';
import {
  getSalesReport,
  getTopProducts,
  getTopCustomers,
  getDashboardStats,
} from '../../controllers/admin/analytics.controller.js';

const router = Router();

// All routes require admin authentication (checked in controllers)
router.get('/sales', getSalesReport);
router.get('/top-products', getTopProducts);
router.get('/top-customers', getTopCustomers);
router.get('/dashboard', getDashboardStats);

export default router;
