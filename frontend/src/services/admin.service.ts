import api from './auth.service';
import { Product, Category } from './product.service';

export interface CreateProductData {
  sku: string;
  name: string;
  description: string;
  hsn_code: string;
  manufacturer: string;
  pack_size: string;
  unit_of_measure: string;
  base_price: number;
  gst_rate: number;
  category_id: number;
  image_url?: string;
  specifications?: string;
  stock_quantity: number;
  low_stock_threshold: number;
  is_active: boolean;
}

export const adminService = {
  // Product Management
  async createProduct(data: CreateProductData): Promise<Product> {
    const response = await api.post('/admin/products', data);
    return response.data;
  },

  async updateProduct(id: number, data: Partial<CreateProductData>): Promise<Product> {
    const response = await api.patch(`/admin/products/${id}`, data);
    return response.data;
  },

  async deleteProduct(id: number): Promise<{ message: string; soft_delete: boolean }> {
    const response = await api.delete(`/admin/products/${id}`);
    return response.data;
  },

  // Inventory
  async getLowStockProducts(): Promise<{ products: Product[]; count: number }> {
    const response = await api.get('/admin/inventory/low-stock');
    return response.data;
  },

  async getOutOfStockProducts(): Promise<{ products: Product[]; count: number }> {
    const response = await api.get('/admin/inventory/out-of-stock');
    return response.data;
  },

  // Category Management
  async createCategory(data: {
    name: string;
    slug: string;
    parent_id?: number | null;
    display_order?: number;
  }): Promise<Category> {
    const response = await api.post('/admin/categories', data);
    return response.data;
  },

  async updateCategory(
    id: number,
    data: {
      name?: string;
      slug?: string;
      parent_id?: number | null;
      display_order?: number;
    }
  ): Promise<Category> {
    const response = await api.patch(`/admin/categories/${id}`, data);
    return response.data;
  },

  async deleteCategory(id: number): Promise<{ message: string }> {
    const response = await api.delete(`/admin/categories/${id}`);
    return response.data;
  },
};
