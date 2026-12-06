import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Building2,
  User,
  Mail,
  Phone,
  FileText,
  MapPin,
  CreditCard,
  TrendingUp,
  AlertCircle,
  Calendar,
  CheckCircle,
  X,
  Save,
  Edit,
  ShoppingCart,
  Search,
} from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showCreditForm, setShowCreditForm] = useState(false);
  const [creditLimit, setCreditLimit] = useState('');
  const [paymentTerms, setPaymentTerms] = useState<'net_15' | 'net_30' | 'net_45' | 'net_60'>(
    'net_30'
  );

  useEffect(() => {
    loadCustomer();
  }, [id]);

  const loadCustomer = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await adminService.getCustomerDetails(parseInt(id));
      console.log('Customer data received:', data);
      setCustomer(data.customer);
      setOrders(data.orders || []);
      if (data.customer.has_credit) {
        setCreditLimit(String(data.customer.credit_limit || 0));
        const terms = data.customer.payment_terms as 'net_15' | 'net_30' | 'net_45' | 'net_60';
        setPaymentTerms(terms || 'net_30');
      }
    } catch (error) {
      console.error('Failed to load customer:', error);
      toast.error('Failed to load customer details');
    } finally {
      setLoading(false);
    }
  };

  const handleSetCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    const limit = parseFloat(creditLimit);
    if (isNaN(limit) || limit < 0) {
      toast.warning('Please enter a valid credit limit');
      return;
    }

    setUpdating(true);
    try {
      await adminService.setCustomerCredit(customer.id, limit, paymentTerms);
      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-semibold">Credit Updated Successfully!</p>
            <p className="text-sm text-gray-600">
              Credit limit set to ₹{limit.toFixed(2)}
            </p>
          </div>
        </div>
      );
      setShowCreditForm(false);
      loadCustomer();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to set credit');
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  const formatPaymentTerms = (terms: string | null) => {
    if (!terms) return 'N/A';
    return terms.replace('net_', 'Net ') + ' days';
  };

  const getOrderStatusVariant = (status: string): 'success' | 'warning' | 'error' | 'default' => {
    const map: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
      pending: 'warning',
      confirmed: 'default',
      processing: 'default',
      shipped: 'default',
      delivered: 'success',
      cancelled: 'error',
    };
    return map[status] || 'default';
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
            <p className="text-gray-600 font-medium">Loading customer...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!customer) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Customer not found</h3>
          <p className="text-sm text-gray-600">The customer you're looking for doesn't exist</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                {customer.organization_name}
              </h1>
              <p className="text-sm text-gray-600">Customer Details & Order History</p>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Contact Information */}
          <Card className="shadow-lg border-2 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900">Contact Information</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <User className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Contact Person</p>
                    <p className="text-sm font-semibold text-gray-900">{customer.contact_person_name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-semibold text-gray-900">{customer.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="text-sm font-semibold text-gray-900">{customer.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">GSTIN</p>
                    <p className="text-sm font-mono font-semibold text-gray-900">{customer.gstin}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500">Account Status</p>
                    <Badge variant={customer.is_active ? 'success' : 'error'}>
                      {customer.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Billing Address */}
          <Card className="shadow-lg border-2 border-indigo-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900">Billing Address</h3>
              </div>
              <div className="text-sm text-gray-700 leading-relaxed">
                {customer.billing_address ? (
                  <>
                    <p className="font-semibold">{customer.billing_address.line1}</p>
                    {customer.billing_address.line2 && (
                      <p className="font-semibold">{customer.billing_address.line2}</p>
                    )}
                    <p className="mt-2">
                      {customer.billing_address.city}, {customer.billing_address.state}
                    </p>
                    <p>{customer.billing_address.pincode}</p>
                  </>
                ) : (
                  <p className="text-gray-500 italic">No address provided</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Credit Information */}
        <Card className="shadow-lg mb-6 border-2 border-green-200">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-green-600" />
                <h2 className="text-xl font-bold text-gray-900">Credit Information</h2>
              </div>
              {!showCreditForm && (
                <Button
                  onClick={() => setShowCreditForm(true)}
                  className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  {customer.has_credit ? 'Update Credit' : 'Approve Credit'}
                </Button>
              )}
            </div>

            {customer.has_credit && !showCreditForm ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CreditCard className="w-4 h-4 text-indigo-600" />
                      <p className="text-xs font-semibold text-gray-700 uppercase">Credit Limit</p>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(customer.credit_limit || 0)}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <p className="text-xs font-semibold text-gray-700 uppercase">Available</p>
                    </div>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(customer.available_credit || 0)}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-white">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-orange-600" />
                      <p className="text-xs font-semibold text-gray-700 uppercase">Outstanding</p>
                    </div>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatCurrency(customer.outstanding_balance || 0)}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-purple-600" />
                      <p className="text-xs font-semibold text-gray-700 uppercase">Terms</p>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {formatPaymentTerms(customer.payment_terms)}
                    </p>
                  </CardContent>
                </Card>
              </div>
            ) : showCreditForm ? (
              <form onSubmit={handleSetCredit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-gray-500" />
                        Credit Limit (₹) <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="number"
                      value={creditLimit}
                      onChange={(e) => setCreditLimit(e.target.value)}
                      min="0"
                      step="0.01"
                      required
                      placeholder="Enter credit limit"
                      className="border-2 focus:border-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        Payment Terms <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <select
                      value={paymentTerms}
                      onChange={(e) =>
                        setPaymentTerms(
                          e.target.value as 'net_15' | 'net_30' | 'net_45' | 'net_60'
                        )
                      }
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:ring-green-500"
                    >
                      <option value="net_15">Net 15 days</option>
                      <option value="net_30">Net 30 days</option>
                      <option value="net_45">Net 45 days</option>
                      <option value="net_60">Net 60 days</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={updating}
                    className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                  >
                    {updating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Approve Credit
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setShowCreditForm(false)}
                    variant="outline"
                    className="border-2"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <p className="text-gray-600 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-gray-400" />
                No credit approved for this customer yet.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Order History */}
        <Card className="shadow-lg">
          <CardContent className="p-0">
            <div className="px-6 py-4 border-b bg-gray-50">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-gray-600" />
                <h2 className="text-xl font-bold text-gray-900">Order History</h2>
                <Badge variant="default" className="ml-auto bg-gray-100 text-gray-700">
                  {orders.length} orders
                </Badge>
              </div>
            </div>

            {orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Order Number
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Payment Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          {order.order_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(order.created_at).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                          {order.payment_type.replace('_', ' ')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={getOrderStatusVariant(order.status)} className="capitalize">
                            {order.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingCart className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">No orders yet</h3>
                <p className="text-sm text-gray-600">This customer hasn't placed any orders</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
