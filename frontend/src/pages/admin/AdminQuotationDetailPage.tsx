import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import {
  FileText,
  ArrowLeft,
  User,
  Calendar,
  Package,
  Download,
  Mail,
  CheckCircle,
  XCircle,
  Edit,
} from 'lucide-react';
import api from '../../services/auth.service';
import { toast } from 'sonner';
import { AdminLayout } from '../../components/AdminLayout';

interface QuoteItem {
  id: number;
  product_id: number;
  product_name: string;
  hsn_code: string;
  pack_size: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  line_total: number;
}

interface Quote {
  id: number;
  quote_number: string;
  customer_id: number;
  organization_name: string;
  email: string;
  phone: string;
  billing_address: any;
  gstin: string;
  subtotal: number;
  gst_amount: number;
  total: number;
  validity_days: number;
  issued_date: string;
  expires_at: string;
  status: 'pending' | 'sent' | 'accepted' | 'rejected' | 'expired';
  accepted_at: string | null;
  notes: string | null;
  created_at: string;
}

export function AdminQuotationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (id) {
      loadQuoteDetails();
    }
  }, [id]);

  const loadQuoteDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/quotes/${id}`);
      setQuote(response.data.quote);
      setItems(response.data.items || []);
    } catch (error) {
      console.error('Error loading quote:', error);
      toast.error('Failed to load quotation details');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await api.get(`/admin/quotes/${id}/pdf`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `quote-${quote?.quote_number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  const handleEmailQuote = async () => {
    try {
      setSending(true);
      await api.post(`/admin/quotes/${id}/email`);
      toast.success('Quotation emailed successfully!');
    } catch (error: any) {
      console.error('Error emailing quote:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to email quotation');
    } finally {
      setSending(false);
    }
  };

  const getStatusVariant = (status: Quote['status']): 'default' | 'success' | 'warning' | 'error' => {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'error'> = {
      pending: 'warning',
      sent: 'default',
      accepted: 'success',
      rejected: 'error',
      expired: 'default',
    };
    return variants[status] || 'default';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatAddress = (address: any) => {
    if (!address) return 'N/A';
    return `${address.line1}${address.line2 ? ', ' + address.line2 : ''}, ${address.city}, ${address.state} - ${address.pincode}`;
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading quotation...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!quote) {
    return (
      <AdminLayout>
        <div className="text-center py-20">
          <XCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Quotation Not Found</h2>
          <p className="text-gray-600 mb-6">The quotation you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/admin/quotations')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quotations
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Button
              onClick={() => navigate('/admin/quotations')}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                    {quote.quote_number}
                  </h1>
                  <Badge variant={getStatusVariant(quote.status)} className="capitalize">
                    {quote.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">Quotation Details</p>
              </div>
            </div>
            <div className="flex gap-2">
              {quote.status === 'pending' && (
                <Button
                  onClick={() => navigate(`/admin/quotations/${id}/edit`)}
                  variant="outline"
                  className="border-2"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                className="border-2"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
              <Button
                onClick={handleEmailQuote}
                disabled={sending}
                className="bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700"
              >
                <Mail className="w-4 h-4 mr-2" />
                {sending ? 'Sending...' : 'Email to Customer'}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer & Quote Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Details */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-teal-600" />
                  Customer Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Organization</label>
                    <p className="text-gray-900 font-medium">{quote.organization_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Email</label>
                    <p className="text-gray-900">{quote.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Phone</label>
                    <p className="text-gray-900">{quote.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">GSTIN</label>
                    <p className="text-gray-900 font-mono">{quote.gstin}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-semibold text-gray-600">Billing Address</label>
                    <p className="text-gray-900">{formatAddress(quote.billing_address)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quote Items */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-teal-600" />
                  Items ({items.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">HSN</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Pack Size</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Qty</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Unit Price</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">GST %</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.product_name}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 font-mono">{item.hsn_code}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.pack_size}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right">
                            ₹{Number(item.unit_price).toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 text-right">
                            {Number(item.gst_rate).toFixed(1)}%
                          </td>
                          <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">
                            ₹{Number(item.line_total).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals */}
                <div className="mt-6 flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-semibold text-gray-900">₹{Number(quote.subtotal).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">GST:</span>
                      <span className="font-semibold text-gray-900">₹{Number(quote.gst_amount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t-2 border-gray-200 pt-2">
                      <span className="text-gray-900">Total:</span>
                      <span className="text-teal-600">₹{Number(quote.total).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {quote.notes && (
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Notes</h2>
                  <p className="text-gray-700 whitespace-pre-wrap">{quote.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quote Status */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-teal-600" />
                  Quote Status
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Status</label>
                    <div className="mt-1">
                      <Badge variant={getStatusVariant(quote.status)} className="capitalize text-sm px-3 py-1">
                        {quote.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Issued Date</label>
                    <p className="text-gray-900">{formatDate(quote.issued_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Valid Until</label>
                    <p className="text-gray-900 font-medium">{formatDate(quote.expires_at)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Validity Period</label>
                    <p className="text-gray-900">{quote.validity_days} days</p>
                  </div>
                  {quote.accepted_at && (
                    <div>
                      <label className="text-sm font-semibold text-gray-600">Accepted On</label>
                      <p className="text-gray-900 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        {formatDate(quote.accepted_at)}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="space-y-2">
                  {quote.status === 'pending' && (
                    <Button
                      onClick={() => navigate(`/admin/quotations/${id}/edit`)}
                      variant="outline"
                      className="w-full border-2"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Quotation
                    </Button>
                  )}
                  <Button
                    onClick={handleDownloadPDF}
                    variant="outline"
                    className="w-full border-2"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button
                    onClick={handleEmailQuote}
                    disabled={sending}
                    variant="outline"
                    className="w-full border-2"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    {sending ? 'Sending...' : 'Email to Customer'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
