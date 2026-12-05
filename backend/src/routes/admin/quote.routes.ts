import { Router } from 'express';
import {
  createQuote,
  updateQuote,
  listQuotes,
  getQuote,
  generateQuotePDF,
  emailQuote,
} from '../../controllers/admin/quote.controller.js';

const router = Router();

// All routes require admin authentication (checked in controllers)
router.post('/', createQuote);
router.put('/:id', updateQuote);
router.get('/', listQuotes);
router.get('/:id', getQuote);
router.get('/:id/pdf', generateQuotePDF);
router.post('/:id/email', emailQuote);

export default router;
