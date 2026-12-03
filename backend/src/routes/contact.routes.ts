import { Router } from 'express';
import { submitContactForm, getFAQ } from '../controllers/contact.controller.js';

const router = Router();

// Public routes (no authentication required)
router.post('/', submitContactForm);
router.get('/faq', getFAQ);

export default router;
