import { Router } from 'express';
import {
  listCustomerQuotes,
  getCustomerQuote,
  acceptQuote,
} from '../controllers/quote.controller.js';

const router = Router();

// All routes require customer authentication (checked in controllers)
router.get('/', listCustomerQuotes);
router.get('/:id', getCustomerQuote);
router.post('/:id/accept', acceptQuote);

export default router;
