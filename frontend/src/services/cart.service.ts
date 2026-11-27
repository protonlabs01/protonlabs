import api from './auth.service';

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  sku: string;
  name: string;
  base_price: number;
  gst_rate: number;
  pack_size: string;
  unit_of_measure: string;
  stock_quantity: number;
  image_url?: string;
}

export interface GSTBreakdown {
  type: 'intra-state' | 'inter-state';
  cgst?: number;
  sgst?: number;
  igst?: number;
  total: number;
}

export interface CartTotals {
  subtotal: number;
  gst: GSTBreakdown;
  shipping: number;
  total: number;
}

export interface Cart {
  items: CartItem[];
  totals: CartTotals;
  itemCount: number;
}

export const cartService = {
  async getCart(): Promise<Cart> {
    const response = await api.get('/cart');
    return response.data;
  },

  async addToCart(productId: number, quantity: number): Promise<void> {
    await api.post('/cart/items', {
      product_id: productId,
      quantity,
    });
  },

  async updateCartItem(itemId: number, quantity: number): Promise<void> {
    await api.patch(`/cart/items/${itemId}`, { quantity });
  },

  async removeFromCart(itemId: number): Promise<void> {
    await api.delete(`/cart/items/${itemId}`);
  },

  async clearCart(): Promise<void> {
    await api.delete('/cart');
  },
};
