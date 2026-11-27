import { Router } from 'express';
import {
  listCustomers,
  getCustomerDetails,
  setCustomerCredit,
} from '../../controllers/admin/customer.controller.js';

const router = Router();

// All admin customer routes require authentication (checked via session middleware)
router.get('/', listCustomers);
router.get('/:id', getCustomerDetails);
router.post('/:id/credit', setCustomerCredit);

export default router;
