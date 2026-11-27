import { Router } from 'express';
import { addFavorite, listFavorites, removeFavorite } from '../controllers/favorite.controller';

const router = Router();

// All routes require authentication (checked in controllers)
router.post('/', addFavorite);
router.get('/', listFavorites);
router.delete('/:productId', removeFavorite);

export default router;
