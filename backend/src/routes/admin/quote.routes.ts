import { Router } from 'express';
import {
  createQuote,
  listQuotes,
  getQuote,
  generateQuotePDF,
  emailQuote,
} from '../../controllers/admin/quote.controller.js';

const router = Router();

// All routes require admin authentication (checked in controllers)
router.post('/', createQuote);
router.get('/', listQuotes);
router.get('/:id', getQuote);
router.get('/:id/pdf', generateQuotePDF);
router.post('/:id/email', emailQuote);

export default router;
