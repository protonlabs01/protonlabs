import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/admin.service';

interface CreditReviewOrder {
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
}

export function AdminCreditReviewPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<CreditReviewOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await adminService.getCreditReviewOrders();
      setOrders(data.orders);
    } catch (error) {
      console.error('Failed to load credit review orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (orderId: number) => {
    if (!confirm('Approve this over-limit credit order?')) return;

    setProcessing(orderId);
    try {
      await adminService.approveCreditOrder(orderId, true);
      alert('Order approved successfully');
      loadOrders();
    } catch (error: any) {
      alert(error.response?.data?.error?.message || 'Failed to approve order');
    } finally {
      setProcessing(null);
    }
  };

  const handleRejectClick = (orderId: number) => {
    setSelectedOrderId(orderId);
    setShowRejectModal(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedOrderId) return;

    setProcessing(selectedOrderId);
    try {
      await adminService.approveCreditOrder(selectedOrderId, false, rejectionReason);
      alert('Order rejected successfully');
      setShowRejectModal(false);
      setRejectionReason('');
      loadOrders();
    } catch (error: any) {
      alert(error.response?.data?.error?.message || 'Failed to reject order');
    } finally {
      setProcessing(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link to="/admin/dashboard" className="text-blue-600 hover:underline">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Credit Review Queue</h1>
          <p className="text-gray-600 mt-2">
            Orders that exceed customer credit limits and require approval
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-green-600 text-5xl mb-4">✓</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">All Caught Up!</h3>
            <p className="text-gray-600">No orders pending credit review</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order.order_number}
                      </h3>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded">
                        NEEDS REVIEW
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      {formatCurrency(order.total)}
                    </div>
                    <div className="text-sm text-red-600 font-medium">
                      Over Limit: {formatCurrency(order.over_limit_amount)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Customer</p>
                    <p className="font-medium text-gray-900">{order.organization_name}</p>
                    <p className="text-sm text-gray-600">{order.contact_person_name}</p>
                    <p className="text-sm text-gray-600">{order.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Credit Limit</p>
                    <p className="font-medium text-gray-900">
                      {formatCurrency(order.credit_limit)}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">Available Credit</p>
                    <p className="font-medium text-gray-900">
                      {formatCurrency(order.available_credit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Situation</p>
                    <p className="text-sm text-gray-900">
                      Order Total: {formatCurrency(order.total)}
                    </p>
                    <p className="text-sm text-gray-900">
                      Available: {formatCurrency(order.available_credit)}
                    </p>
                    <p className="text-sm font-semibold text-red-600 mt-1">
                      Exceeds by: {formatCurrency(order.over_limit_amount)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleApprove(order.id)}
                    disabled={processing === order.id}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {processing === order.id ? 'Approving...' : 'Approve Order'}
                  </button>
                  <button
                    onClick={() => handleRejectClick(order.id)}
                    disabled={processing === order.id}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    Reject Order
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Order</h3>
              <p className="text-gray-600 mb-4">
                Please provide a reason for rejecting this order:
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                placeholder="e.g., Customer has exceeded credit limit significantly..."
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border mb-4"
              />
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectConfirm}
                  disabled={!rejectionReason.trim() || processing !== null}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {processing ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
