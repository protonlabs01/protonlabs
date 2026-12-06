import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  DollarSign,
  Calendar,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  User,
  Building2,
  Receipt,
  CreditCard,
  History
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';

interface InvoiceDetails {
  id: number;
  invoice_number: string;
  order_number: string;
  customer_name: string;
  customer_id: number;
  invoice_date: string;
  due_date: string;
  subtotal: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total: number;
  amount_paid: number;
  payment_status: 'unpaid' | 'paid';
  paid_at: string | null;
}

interface PaymentHistory {
  id: number;
  amount: number;
  payment_date: string;
  payment_method: string;
  reference_number: string | null;
  notes: string | null;
  created_at: string;
  recorded_by_email: string;
}

export function RecordPaymentPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<InvoiceDetails | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [formData, setFormData] = useState({
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'bank_transfer',
    reference_number: '',
    notes: '',
  });

  useEffect(() => {
    fetchInvoiceDetails();
    fetchPaymentHistory();
  }, [invoiceId]);

  const fetchInvoiceDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/payments/invoices/${invoiceId}`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch invoice');

      const data = await response.json();
      setInvoice(data);

      // Set default amount to remaining balance
      const remaining = data.total - data.amount_paid;
      setFormData((prev) => ({ ...prev, amount: remaining.toFixed(2) }));
    } catch (error) {
      console.error('Failed to fetch invoice:', error);
      toast.error('Failed to load invoice details');
      navigate('/admin/payments');
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await fetch(`/api/admin/payments/invoice/${invoiceId}`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch payment history');

      const data = await response.json();
      setPaymentHistory(data.payments || []);
    } catch (error) {
      console.error('Failed to fetch payment history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.warning('Please enter a valid payment amount');
      return;
    }

    const remaining = invoice!.total - invoice!.amount_paid;
    if (amount > remaining) {
      toast.error(`Payment amount cannot exceed remaining balance of ₹${remaining.toFixed(2)}`);
      return;
    }

    try {
      setSubmitting(true);
      const response = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          invoice_id: invoice!.id,
          amount,
          payment_date: formData.payment_date,
          payment_method: formData.payment_method,
          reference_number: formData.reference_number || undefined,
          notes: formData.notes || undefined,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to record payment');
      }

      toast.success('Payment recorded successfully');
      navigate('/admin/payments');
    } catch (error: any) {
      console.error('Failed to record payment:', error);
      toast.error(error.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysOverdue = () => {
    if (!invoice || invoice.payment_status === 'paid') return 0;
    const days = Math.floor((new Date().getTime() - new Date(invoice.due_date).getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            <p className="text-gray-500">Loading invoice details...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!invoice) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-900 font-semibold text-lg">Invoice not found</p>
          <Button onClick={() => navigate('/admin/payments')} className="mt-4">
            Back to Payments
          </Button>
        </div>
      </AdminLayout>
    );
  }

  const remaining = invoice.total - invoice.amount_paid;
  const isFullyPaid = invoice.payment_status === 'paid';
  const daysOverdue = getDaysOverdue();

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/payments')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Payments
            </Button>
          </div>
          {isFullyPaid && (
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-4 py-2 text-sm">
              <CheckCircle className="w-4 h-4 mr-2" />
              Invoice Fully Paid
            </Badge>
          )}
        </div>

        {/* Page Title */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-teal-500 to-indigo-600 rounded-lg">
                <Receipt className="w-8 h-8 text-white" />
              </div>
              {isFullyPaid ? 'Invoice Details' : 'Record Payment'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isFullyPaid
                ? `View details and payment history for invoice ${invoice.invoice_number}`
                : `Record payment received for invoice ${invoice.invoice_number}`
              }
            </p>
          </div>

          {daysOverdue > 0 && !isFullyPaid && (
            <Badge className="bg-red-100 text-red-800 border-red-200 px-4 py-2">
              <AlertCircle className="w-4 h-4 mr-2" />
              {daysOverdue} days overdue
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Invoice Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Invoice Information */}
            <Card className="border-l-4 border-l-teal-500">
              <CardHeader className="bg-gray-50 border-b">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-teal-600" />
                  Invoice Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Invoice Number
                    </label>
                    <p className="text-xl font-bold text-gray-900 mt-1">{invoice.invoice_number}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Receipt className="w-4 h-4" />
                      Order Number
                    </label>
                    <p className="text-xl font-bold text-gray-900 mt-1">{invoice.order_number}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      Customer
                    </label>
                    <p className="text-lg font-semibold text-gray-900 mt-1">{invoice.customer_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Customer ID
                    </label>
                    <p className="text-lg font-semibold text-gray-900 mt-1">#{invoice.customer_id}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mt-6 pt-6 border-t">
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Invoice Date
                    </label>
                    <p className="text-lg font-semibold text-gray-900 mt-1">{formatDate(invoice.invoice_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Due Date
                    </label>
                    <p className={`text-lg font-semibold mt-1 ${daysOverdue > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                      {formatDate(invoice.due_date)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Amount Breakdown */}
            <Card className="border-l-4 border-l-indigo-500">
              <CardHeader className="bg-gray-50 border-b">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-indigo-600" />
                  Amount Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b">
                    <span className="text-gray-600 font-medium">Subtotal:</span>
                    <span className="text-lg font-semibold text-gray-900">{formatCurrency(invoice.subtotal)}</span>
                  </div>

                  {invoice.cgst_amount > 0 && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">CGST:</span>
                        <span className="font-semibold text-gray-700">{formatCurrency(invoice.cgst_amount)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">SGST:</span>
                        <span className="font-semibold text-gray-700">{formatCurrency(invoice.sgst_amount)}</span>
                      </div>
                    </>
                  )}

                  {invoice.igst_amount > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">IGST:</span>
                      <span className="font-semibold text-gray-700">{formatCurrency(invoice.igst_amount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t-2 border-gray-300">
                    <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                    <span className="text-2xl font-bold text-indigo-600">{formatCurrency(invoice.total)}</span>
                  </div>

                  {invoice.amount_paid > 0 && (
                    <>
                      <div className="flex justify-between items-center pt-3 border-t">
                        <span className="text-gray-600">Amount Paid:</span>
                        <span className="text-lg font-semibold text-emerald-600">{formatCurrency(invoice.amount_paid)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t-2 border-gray-300">
                        <span className="text-lg font-bold text-gray-900">Remaining Balance:</span>
                        <span className="text-2xl font-bold text-orange-600">{formatCurrency(remaining)}</span>
                      </div>
                    </>
                  )}
                </div>

                {!isFullyPaid && remaining > 0 && (
                  <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-amber-900 mb-1">Outstanding Payment</p>
                        <p className="text-sm text-amber-700">
                          {remaining === invoice.total
                            ? 'Full payment is pending for this invoice.'
                            : `Partial payment of ${formatCurrency(invoice.amount_paid)} received. Remaining amount: ${formatCurrency(remaining)}.`
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {isFullyPaid && (
                  <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-emerald-900 mb-1">Invoice Paid in Full</p>
                        <p className="text-sm text-emerald-700">
                          Payment completed on {formatDate(invoice.paid_at!)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment History */}
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="bg-gray-50 border-b">
                <CardTitle className="flex items-center gap-2">
                  <History className="w-5 h-5 text-purple-600" />
                  Payment History
                  <Badge variant="outline" className="ml-2">{paymentHistory.length} records</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {loadingHistory ? (
                  <p className="text-gray-500 text-center py-4">Loading payment history...</p>
                ) : paymentHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No payments recorded yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {paymentHistory.map((payment, index) => (
                      <div
                        key={payment.id}
                        className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-50 rounded-lg">
                              <CheckCircle className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-lg">
                                {formatCurrency(payment.amount)}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                Payment #{paymentHistory.length - index}
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline" className="capitalize">
                            {payment.payment_method.replace('_', ' ')}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Date:</span>
                            <span className="ml-2 font-medium text-gray-900">
                              {formatDate(payment.payment_date)}
                            </span>
                          </div>
                          {payment.reference_number && (
                            <div>
                              <span className="text-gray-500">Reference:</span>
                              <span className="ml-2 font-medium text-gray-900">
                                {payment.reference_number}
                              </span>
                            </div>
                          )}
                        </div>

                        {payment.notes && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Notes:</span> {payment.notes}
                            </p>
                          </div>
                        )}

                        <div className="mt-3 text-xs text-gray-500">
                          Recorded by {payment.recorded_by_email} on {formatDate(payment.created_at)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Payment Form */}
          <div className="lg:col-span-1">
            {!isFullyPaid ? (
              <Card className="sticky top-6 border-2 border-teal-200">
                <CardHeader className="bg-gradient-to-r from-teal-50 to-indigo-50 border-b-2 border-teal-200">
                  <CardTitle className="flex items-center gap-2 text-teal-900">
                    <CreditCard className="w-5 h-5" />
                    Record New Payment
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Payment Amount <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">
                          ₹
                        </span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          max={remaining}
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          className="pl-8 text-lg font-semibold"
                          placeholder="0.00"
                          required
                        />
                      </div>
                      <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Maximum: {formatCurrency(remaining)}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Payment Date <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="date"
                        value={formData.payment_date}
                        onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                        max={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Payment Method <span className="text-red-500">*</span>
                      </label>
                      <Select
                        value={formData.payment_method}
                        onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                      >
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="check">Check</option>
                        <option value="cash">Cash</option>
                        <option value="online">Online Payment</option>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Reference Number
                      </label>
                      <Input
                        type="text"
                        value={formData.reference_number}
                        onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                        placeholder="Transaction ID, check number, etc."
                      />
                      <p className="text-xs text-gray-500 mt-1">Optional</p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Notes
                      </label>
                      <textarea
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                        rows={4}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Additional notes about this payment..."
                      />
                      <p className="text-xs text-gray-500 mt-1">Optional</p>
                    </div>

                    <div className="flex flex-col gap-3 pt-4 border-t">
                      <Button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white py-3"
                      >
                        {submitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Recording Payment...
                          </>
                        ) : (
                          <>
                            <DollarSign className="w-5 h-5 mr-2" />
                            Record Payment
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate('/admin/payments')}
                        disabled={submitting}
                        className="w-full"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card className="sticky top-6 border-2 border-emerald-200 bg-emerald-50">
                <CardContent className="pt-6 text-center">
                  <div className="p-4 bg-white rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <CheckCircle className="w-12 h-12 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">Invoice Paid in Full</h3>
                  <p className="text-emerald-700 mb-6">
                    This invoice has been fully paid. No further action required.
                  </p>
                  <Button
                    onClick={() => navigate('/admin/payments')}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    Back to Payments
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
