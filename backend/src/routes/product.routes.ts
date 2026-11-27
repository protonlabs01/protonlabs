import { Router } from 'express';
import { listProducts, getProductById, searchAutocomplete } from '../controllers/product.controller.js';

const router = Router();

router.get('/autocomplete', searchAutocomplete);
router.get('/', listProducts);
router.get('/:id', getProductById);

export default router;
