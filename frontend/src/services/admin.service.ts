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

  // Customer Management
  async listCustomers(
    page = 1,
    limit = 20
  ): Promise<{
    customers: Array<{
      id: number;
      organization_name: string;
      contact_person_name: string;
      email: string;
      phone: string;
      has_credit: boolean;
      credit_limit: number | null;
      payment_terms: string | null;
      outstanding_balance: number;
      available_credit: number;
      is_active: boolean;
    }>;
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await api.get(`/admin/customers?${params}`);
    return response.data;
  },

  async getCustomerDetails(customerId: number): Promise<{
    customer: {
      id: number;
      organization_name: string;
      contact_person_name: string;
      email: string;
      phone: string;
      gstin: string;
      billing_address: any;
      has_credit: boolean;
      credit_limit: number | null;
      payment_terms: string | null;
      outstanding_balance: number;
      available_credit: number;
      user_email: string;
      is_active: boolean;
    };
    orders: Array<any>;
  }> {
    const response = await api.get(`/admin/customers/${customerId}`);
    return response.data;
  },

  async setCustomerCredit(
    customerId: number,
    credit_limit: number,
    payment_terms: 'net_15' | 'net_30' | 'net_45' | 'net_60'
  ): Promise<{
    customer: any;
    message: string;
  }> {
    const response = await api.post(`/admin/customers/${customerId}/credit`, {
      credit_limit,
      payment_terms,
    });
    return response.data;
  },

  // Credit Review
  async getCreditReviewOrders(): Promise<{
    orders: Array<{
      id: number;
      order_number: string;
      customer_id: number;
      total: number;
      status: string;
      payment_type: string;
      created_at: string;
      organization_name: string;
      contact_person_name: string;
      email: string;
      credit_limit: number;
      available_credit: number;
      over_limit_amount: number;
    }>;
    count: number;
  }> {
    const response = await api.get('/admin/orders/credit-review');
    return response.data;
  },

  async approveCreditOrder(
    orderId: number,
    approved: boolean,
    rejection_reason?: string
  ): Promise<{
    order: any;
    message: string;
  }> {
    const response = await api.post(`/admin/orders/${orderId}/approve-credit`, {
      approved,
      rejection_reason,
    });
    return response.data;
  },

  async confirmBankTransfer(orderId: number): Promise<{ message: string }> {
    const response = await api.post(`/admin/orders/${orderId}/confirm-bank-transfer`);
    return response.data;
  },

  async getLowStockProducts(): Promise<{
    products: any[];
    count: number;
  }> {
    const response = await api.get('/admin/inventory/low-stock');
    return response.data;
  },

  async getOutOfStockProducts(): Promise<{
    products: any[];
    count: number;
  }> {
    const response = await api.get('/admin/inventory/out-of-stock');
    return response.data;
  },
};
