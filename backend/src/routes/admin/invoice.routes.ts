import { Router } from 'express';
import {
  listAllInvoices,
  generateInvoiceForOrder,
  markInvoicePaid,
} from '../../controllers/admin/invoice.controller.js';

const router = Router();

// All routes require admin authentication (checked in controllers)
router.get('/', listAllInvoices);
router.post('/generate/:orderId', generateInvoiceForOrder);
router.post('/:id/mark-paid', markInvoicePaid);

export default router;
