import api from './api';

export interface RecordPaymentData {
  invoice_id: number;
  amount: number;
  payment_date: string;
  payment_method: 'bank_transfer' | 'check' | 'cash' | 'online';
  reference_number?: string;
  notes?: string;
}

export interface Payment {
  id: number;
  invoice_id: number;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference_number: string | null;
  notes: string | null;
  created_at: string;
  invoice_number: string;
  order_id: number;
  organization_name: string;
  recorded_by_email: string | null;
}

export interface InvoicePayment {
  id: number;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference_number: string | null;
  notes: string | null;
  created_at: string;
  recorded_by_email: string | null;
}

export interface CustomerOutstanding {
  customer: {
    id: number;
    organization_name: string;
    has_credit: boolean;
    credit_limit: number;
  };
  outstanding_balance: number;
  available_credit: number;
  unpaid_invoices: Array<{
    id: number;
    invoice_number: string;
    invoice_date: string;
    due_date: string;
    total: number;
  }>;
}

class PaymentService {
  async recordPayment(data: RecordPaymentData) {
    const response = await api.post('/admin/payments', data);
    return response.data;
  }

  async listPayments(filters?: {
    customer_id?: number;
    invoice_id?: number;
    start_date?: string;
    end_date?: string;
    payment_method?: string;
  }) {
    const response = await api.get('/admin/payments', { params: filters });
    return response.data as { payments: Payment[] };
  }

  async getInvoicePayments(invoiceId: number) {
    const response = await api.get(`/admin/payments/invoice/${invoiceId}`);
    return response.data as {
      invoice: {
        id: number;
        invoice_number: string;
        total: number;
        payment_status: string;
      };
      payments: InvoicePayment[];
      summary: {
        total_paid: number;
        remaining_balance: number;
      };
    };
  }

  async getCustomerOutstanding(customerId: number) {
    const response = await api.get(`/admin/payments/customers/${customerId}/outstanding`);
    return response.data as CustomerOutstanding;
  }
}

export default new PaymentService();
