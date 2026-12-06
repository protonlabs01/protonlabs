import { Router } from 'express';
import {
  recordPayment,
  listPayments,
  getInvoicePayments,
  getCustomerOutstanding,
  listInvoices,
  getInvoiceDetails,
} from '../../controllers/admin/payment.controller.js';

const router = Router();

// All routes require admin authentication (checked in controllers)
router.post('/', recordPayment);
router.get('/', listPayments);
router.get('/invoices', listInvoices);
router.get('/invoices/:invoiceId', getInvoiceDetails);
router.get('/invoice/:invoiceId', getInvoicePayments);
router.get('/customers/:customerId/outstanding', getCustomerOutstanding);

export default router;
