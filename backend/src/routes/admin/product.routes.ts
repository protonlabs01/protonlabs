import { Router } from 'express';
import {
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getOutOfStockProducts,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../controllers/admin/product.controller.js';
import { listProducts } from '../../controllers/product.controller.js';
import { authenticateSession } from '../../middleware/auth.middleware.js';

const router = Router();

// All admin routes require session authentication
router.use(authenticateSession);

// Product management
router.get('/', listProducts); // List all products for admin
router.post('/products', createProduct);
router.patch('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Inventory reports
router.get('/inventory/low-stock', getLowStockProducts);
router.get('/inventory/out-of-stock', getOutOfStockProducts);

// Category management
router.post('/categories', createCategory);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

export default router;
