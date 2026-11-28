import { Router } from 'express';
import multer from 'multer';
import {
  bulkImportProducts,
  bulkUpdateProducts,
  exportOrders,
  getProductTemplate,
  getProductUpdateTemplate,
} from '../../controllers/admin/bulk.controller.js';

const router = Router();

// Configure multer for CSV file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

// All routes require admin authentication (checked in controllers)

// Product bulk operations
router.post('/products/import', upload.single('file'), bulkImportProducts);
router.post('/products/update', upload.single('file'), bulkUpdateProducts);
router.get('/products/template', getProductTemplate);
router.get('/products/update-template', getProductUpdateTemplate);

// Order export
router.get('/orders/export', exportOrders);

export default router;
