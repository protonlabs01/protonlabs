import { Router } from 'express';
import {
  listInvoices,
  getInvoice,
  downloadInvoicePDF,
} from '../controllers/invoice.controller.js';

const router = Router();

// All routes require authentication (checked in controllers)
router.get('/', listInvoices);
router.get('/:id', getInvoice);
router.get('/:id/pdf', downloadInvoicePDF);

export default router;
