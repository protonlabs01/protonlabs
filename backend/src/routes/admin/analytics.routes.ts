import { Router } from 'express';
import {
  getSalesReport,
  getTopProducts,
  getTopCustomers,
  getDashboardStats,
  getCustomerAnalytics,
  getCreditRiskDashboard,
} from '../../controllers/admin/analytics.controller.js';

const router = Router();

// All routes require admin authentication (checked in controllers)
router.get('/sales', getSalesReport);
router.get('/top-products', getTopProducts);
router.get('/top-customers', getTopCustomers);
router.get('/dashboard', getDashboardStats);
router.get('/customers/:id', getCustomerAnalytics);
router.get('/credit-risk', getCreditRiskDashboard);

export default router;
