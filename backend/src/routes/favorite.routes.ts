import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { addFavorite, listFavorites, removeFavorite } from '../controllers/favorite.controller';

const router = Router();

// All routes require authentication
router.use(requireAuth);

router.post('/', addFavorite);
router.get('/', listFavorites);
router.delete('/:productId', removeFavorite);

export default router;
