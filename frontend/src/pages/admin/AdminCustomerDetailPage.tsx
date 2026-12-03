import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminService } from '../../services/admin.service';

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
      setCustomer(data.customer);
      setOrders(data.orders);
      if (data.customer.has_credit) {
        setCreditLimit(String(data.customer.credit_limit || 0));
        const terms = data.customer.payment_terms as 'net_15' | 'net_30' | 'net_45' | 'net_60';
        setPaymentTerms(terms || 'net_30');
      }
    } catch (error) {
      console.error('Failed to load customer:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) return;

    const limit = parseFloat(creditLimit);
    if (isNaN(limit) || limit < 0) {
      alert('Please enter a valid credit limit');
      return;
    }

    setUpdating(true);
    try {
      await adminService.setCustomerCredit(customer.id, limit, paymentTerms);
      alert('Credit approved successfully');
      setShowCreditForm(false);
      loadCustomer();
    } catch (error: any) {
      alert(error.response?.data?.error?.message || 'Failed to set credit');
    } finally {
      setUpdating(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  const formatPaymentTerms = (terms: string) => {
    return terms.replace('net_', 'Net ') + ' days';
  };

  const getOrderStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-600">Customer not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link to="/admin/customers" className="text-blue-600 hover:underline">
            ← Back to Customers
          </Link>
        </div>

        {/* Customer Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            {customer.organization_name}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Contact Information</h3>
              <div className="text-gray-600 space-y-1">
                <p>
                  <strong>Contact Person:</strong> {customer.contact_person_name}
                </p>
                <p>
                  <strong>Email:</strong> {customer.email}
                </p>
                <p>
                  <strong>Phone:</strong> {customer.phone}
                </p>
                <p>
                  <strong>GSTIN:</strong> {customer.gstin}
                </p>
                <p>
                  <strong>Account Status:</strong>{' '}
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      customer.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {customer.is_active ? 'Active' : 'Inactive'}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Billing Address</h3>
              <div className="text-gray-600">
                <p>{customer.billing_address.line1}</p>
                {customer.billing_address.line2 && <p>{customer.billing_address.line2}</p>}
                <p>
                  {customer.billing_address.city}, {customer.billing_address.state}{' '}
                  {customer.billing_address.pincode}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Credit Information */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Credit Information</h2>
            {!showCreditForm && (
              <button
                onClick={() => setShowCreditForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {customer.has_credit ? 'Update Credit' : 'Approve Credit'}
              </button>
            )}
          </div>

          {customer.has_credit && !showCreditForm ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Credit Limit</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(customer.credit_limit)}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Available Credit</p>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(customer.available_credit)}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Outstanding Balance</p>
                <p className="text-xl font-bold text-orange-600">
                  {formatCurrency(customer.outstanding_balance)}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Payment Terms</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatPaymentTerms(customer.payment_terms)}
                </p>
              </div>
            </div>
          ) : showCreditForm ? (
            <form onSubmit={handleSetCredit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Credit Limit (₹) *
                  </label>
                  <input
                    type="number"
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(e.target.value)}
                    min="0"
                    step="0.01"
                    required
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Terms *
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) =>
                      setPaymentTerms(
                        e.target.value as 'net_15' | 'net_30' | 'net_45' | 'net_60'
                      )
                    }
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                  >
                    <option value="net_15">Net 15 days</option>
                    <option value="net_30">Net 30 days</option>
                    <option value="net_45">Net 45 days</option>
                    <option value="net_60">Net 60 days</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Approve Credit'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreditForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="text-gray-600">No credit approved for this customer yet.</p>
          )}
        </div>

        {/* Order History */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order History</h2>

          {orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Order Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Payment Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {order.order_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {order.payment_type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getOrderStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-6">No orders yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
