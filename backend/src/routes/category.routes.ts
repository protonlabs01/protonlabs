import { Router } from 'express';
import { listCategories, getCategoryById } from '../controllers/category.controller.js';

const router = Router();

router.get('/', listCategories);
router.get('/:id', getCategoryById);

export default router;
