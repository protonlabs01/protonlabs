import api from './auth.service';
import { Product, Category } from './product.service';
import { Order, OrderItem } from './order.service';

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

  // Order Management
  async listOrders(
    page = 1,
    limit = 20,
    filters?: { status?: string; payment_status?: string }
  ): Promise<{
    orders: Order[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (filters?.status) params.append('status', filters.status);
    if (filters?.payment_status) params.append('payment_status', filters.payment_status);

    const response = await api.get(`/admin/orders?${params}`);
    return response.data;
  },

  async getOrderDetails(orderId: number): Promise<{ order: Order; items: OrderItem[] }> {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
  },

  async updateOrderStatus(
    orderId: number,
    status: string,
    tracking_number?: string
  ): Promise<{ order: Order; message: string }> {
    const response = await api.patch(`/admin/orders/${orderId}/status`, {
      status,
      tracking_number,
    });
    return response.data;
  },

  async cancelOrder(
    orderId: number,
    reason?: string
  ): Promise<{ order: Order; message: string }> {
    const response = await api.post(`/admin/orders/${orderId}/cancel`, { reason });
    return response.data;
  },
};
