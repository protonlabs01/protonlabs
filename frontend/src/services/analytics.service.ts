import api from './api';

export interface SalesReportParams {
  start_date?: string;
  end_date?: string;
  group_by?: 'day' | 'week' | 'month';
  category_id?: number;
  customer_id?: number;
}

export interface SalesSummary {
  total_revenue: number;
  order_count: number;
  average_order_value: number;
}

export interface TimeSeriesData {
  period: string;
  order_count: number;
  revenue: number;
}

export interface ProductStats {
  product_id: number;
  product_name: string;
  sku: string;
  total_revenue: number;
  units_sold: number;
}

export interface CustomerStats {
  customer_id: number;
  organization_name: string;
  email: string;
  order_count: number;
  total_spend: number;
}

export interface DashboardStats {
  today: {
    order_count: number;
    revenue: number;
  };
  this_month: {
    order_count: number;
    revenue: number;
  };
  pending_orders: {
    total: number;
    pending_payment: number;
    pending_credit_review: number;
    confirmed: number;
  };
  alerts: {
    low_stock_products: number;
  };
}

class AnalyticsService {
  async getSalesReport(params: SalesReportParams) {
    const response = await api.get('/admin/analytics/sales', { params });
    return response.data as {
      summary: SalesSummary;
      time_series: TimeSeriesData[];
    };
  }

  async getTopProducts(params?: { start_date?: string; end_date?: string; limit?: number }) {
    const response = await api.get('/admin/analytics/top-products', { params });
    return response.data as {
      by_revenue: ProductStats[];
      by_quantity: ProductStats[];
    };
  }

  async getTopCustomers(params?: { start_date?: string; end_date?: string; limit?: number }) {
    const response = await api.get('/admin/analytics/top-customers', { params });
    return response.data as {
      top_customers: CustomerStats[];
    };
  }

  async getDashboardStats() {
    const response = await api.get('/admin/analytics/dashboard');
    return response.data as DashboardStats;
  }

  // Helper to export data to CSV
  exportToCSV(data: any[], filename: string) {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map((row) =>
        headers.map((header) => {
          const value = row[header];
          // Handle values with commas
          if (typeof value === 'string' && value.includes(',')) {
            return `"${value}"`;
          }
          return value;
        }).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export default new AnalyticsService();
