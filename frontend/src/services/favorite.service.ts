import api from './auth.service';
import { Product } from './product.service';

export interface FavoriteProduct extends Product {
  favorite_id: number;
  added_at: string;
}

export const favoriteService = {
  async addFavorite(productId: number): Promise<{ message: string }> {
    const response = await api.post('/favorites', { product_id: productId });
    return response.data;
  },

  async listFavorites(): Promise<{ favorites: FavoriteProduct[]; total: number }> {
    const response = await api.get('/favorites');
    return response.data;
  },

  async removeFavorite(productId: number): Promise<{ message: string }> {
    const response = await api.delete(`/favorites/${productId}`);
    return response.data;
  },
};
