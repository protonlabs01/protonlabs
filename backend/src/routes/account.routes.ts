import { Router } from 'express';
import { getCreditInfo } from '../controllers/account.controller.js';

const router = Router();

// Customer account routes - require authentication
router.get('/credit', getCreditInfo);

export default router;
