import api from './auth.service';

export interface InventoryReceipt {
  id: number;
  product_id: number;
  product_name: string;
  sku: string;
  batch_number: string;
  expiry_date: string | null;
  supplier_name: string;
  quantity_received: number;
  received_date: string;
  notes: string | null;
  created_by: number;
  created_by_email: string;
  created_at: string;
}

export interface StockAdjustment {
  id: number;
  product_id: number;
  product_name: string;
  sku: string;
  quantity_change: number;
  reason: string;
  notes: string | null;
  created_by: number;
  created_by_email: string;
  created_at: string;
}

export interface ReceiveInventoryRequest {
  product_id: number;
  batch_number: string;
  expiry_date?: string;
  supplier_name: string;
  quantity_received: number;
  received_date: string;
  notes?: string;
}

export interface AdjustStockRequest {
  product_id: number;
  quantity_change: number;
  reason: string;
  notes?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  product_id?: number;
  supplier?: string;
  start_date?: string;
  end_date?: string;
}

export interface PaginatedResponse<T> {
  receipts?: T[];
  adjustments?: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const inventoryService = {
  async receiveInventory(data: ReceiveInventoryRequest): Promise<{ message: string }> {
    const response = await api.post('/admin/inventory/receive', data);
    return response.data;
  },

  async listInventoryReceipts(
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<InventoryReceipt>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', String(params.page));
    if (params.limit) queryParams.append('limit', String(params.limit));
    if (params.product_id) queryParams.append('product_id', String(params.product_id));
    if (params.supplier) queryParams.append('supplier', params.supplier);
    if (params.start_date) queryParams.append('start_date', params.start_date);
    if (params.end_date) queryParams.append('end_date', params.end_date);

    const response = await api.get(`/admin/inventory/receipts?${queryParams}`);
    return response.data;
  },

  async adjustStock(data: AdjustStockRequest): Promise<{ message: string; new_stock: number }> {
    const response = await api.post('/admin/inventory/adjust', data);
    return response.data;
  },

  async listStockAdjustments(
    params: PaginationParams = {}
  ): Promise<PaginatedResponse<StockAdjustment>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.append('page', String(params.page));
    if (params.limit) queryParams.append('limit', String(params.limit));
    if (params.product_id) queryParams.append('product_id', String(params.product_id));
    if (params.start_date) queryParams.append('start_date', params.start_date);
    if (params.end_date) queryParams.append('end_date', params.end_date);

    const response = await api.get(`/admin/inventory/adjustments?${queryParams}`);
    return response.data;
  },
};
