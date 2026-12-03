import api from './auth.service';

export interface ShippingAddress {
  contact_name: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface CreateOrderResponse {
  order_id: number;
  order_number: string;
  razorpay_order_id?: string;
  amount?: number;
  currency?: string;
  payment_type?: string;
  total?: number;
  status?: string;
  message?: string;
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  order_id: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: number;
  user_id: number;
  shipping_address: ShippingAddress;
  payment_type: string;
  payment_status: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  subtotal: number;
  gst_amount: number;
  shipping_charge: number;
  total: number;
  status: string;
  tracking_number?: string | null;
  shipped_at?: string | null;
  cancelled_at?: string | null;
  bank_transfer_proof_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  hsn_code: string;
  pack_size: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  line_total: number;
}

export const orderService = {
  async createOrder(
    shipping_address: ShippingAddress,
    payment_type: 'razorpay' | 'credit' | 'bank_transfer' = 'razorpay',
    bank_transfer_proof_url?: string | null
  ): Promise<CreateOrderResponse> {
    const response = await api.post('/orders', {
      shipping_address,
      payment_type,
      bank_transfer_proof_url,
    });
    return response.data;
  },

  async verifyPayment(data: VerifyPaymentRequest): Promise<{ success: boolean; order_number: string; message: string }> {
    const response = await api.post('/orders/verify-payment', data);
    return response.data;
  },

  async getOrders(): Promise<{ orders: Order[] }> {
    const response = await api.get('/orders');
    return response.data;
  },

  async getOrderDetails(orderId: number): Promise<{ order: Order; items: OrderItem[] }> {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  async reorder(orderId: number): Promise<{
    message: string;
    added_count: number;
    skipped_count: number;
    unavailable_products: string[];
  }> {
    const response = await api.post(`/orders/${orderId}/reorder`);
    return response.data;
  },
};
