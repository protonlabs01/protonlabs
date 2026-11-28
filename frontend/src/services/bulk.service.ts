import { apiClient } from './api';

export interface BulkImportResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    sku?: string;
    error: string;
  }>;
}

export const bulkService = {
  async importProducts(file: File): Promise<BulkImportResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/admin/bulk/products/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async updateProducts(file: File): Promise<BulkImportResult> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/admin/bulk/products/update', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async downloadProductTemplate(): Promise<void> {
    const response = await apiClient.get('/admin/bulk/products/template', {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'product-import-template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  async downloadUpdateTemplate(): Promise<void> {
    const response = await apiClient.get('/admin/bulk/products/update-template', {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'product-update-template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  async exportOrders(filters?: {
    status?: string;
    payment_type?: string;
    customer_id?: number;
  }): Promise<void> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.payment_type) params.append('payment_type', filters.payment_type);
    if (filters?.customer_id) params.append('customer_id', filters.customer_id.toString());

    const response = await apiClient.get(`/admin/bulk/orders/export?${params.toString()}`, {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `orders-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
