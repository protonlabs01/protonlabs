import { Router } from 'express';
import {
  receiveInventory,
  listInventoryReceipts,
  adjustStock,
  listStockAdjustments,
  listLowStockProducts,
  listOutOfStockProducts,
} from '../../controllers/admin/inventory.controller';

const router = Router();

// All routes require admin authentication (checked in controllers)

// Inventory receipt routes
router.post('/receive', receiveInventory);
router.get('/receipts', listInventoryReceipts);

// Stock adjustment routes
router.post('/adjust', adjustStock);
router.get('/adjustments', listStockAdjustments);

// Stock status routes
router.get('/low-stock', listLowStockProducts);
router.get('/out-of-stock', listOutOfStockProducts);

export default router;
