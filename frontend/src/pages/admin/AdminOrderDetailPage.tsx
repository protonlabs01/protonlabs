import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminService } from '../../services/admin.service';
import { Order, OrderItem } from '../../services/order.service';

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [confirmingBankTransfer, setConfirmingBankTransfer] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleConfirmBankTransfer = async () => {
    if (!order) return;

    if (!confirm('Confirm that payment has been received and verified?')) {
      return;
    }

    setConfirmingBankTransfer(true);
    try {
      await adminService.confirmBankTransfer(order.id);
      alert('Bank transfer confirmed! Order status updated to confirmed.');
      loadOrder();
    } catch (error: any) {
      console.error('Failed to confirm bank transfer:', error);
      alert(error.response?.data?.error?.message || 'Failed to confirm bank transfer');
    } finally {
      setConfirmingBankTransfer(false);
    }
  };

  const loadOrder = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await adminService.getOrderDetails(parseInt(id));
      setOrder(data.order);
      setItems(data.items);
      setNewStatus(data.order.status);
      setTrackingNumber(data.order.tracking_number || '');
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!order) return;

    if (newStatus === 'shipped' && !trackingNumber) {
      alert('Tracking number is required for shipped status');
      return;
    }

    setUpdating(true);
    try {
      await adminService.updateOrderStatus(order.id, newStatus, trackingNumber);
      alert('Order status updated successfully');
      loadOrder();
    } catch (error: any) {
      alert(error.response?.data?.error?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;

    setUpdating(true);
    try {
      await adminService.cancelOrder(order.id, cancelReason);
      alert('Order cancelled successfully');
      setShowCancelModal(false);
      loadOrder();
    } catch (error: any) {
      alert(error.response?.data?.error?.message || 'Failed to cancel order');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-600">Order not found</p>
        </div>
      </div>
    );
  }

  const canUpdateStatus = order.status !== 'cancelled' && !order.cancelled_at;
  const canCancel = !order.shipped_at && !order.cancelled_at;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link to="/admin/orders" className="text-blue-600 hover:underline">
            ← Back to Orders
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Order #{order.order_number}
              </h1>
              <p className="text-gray-600">
                {new Date(order.created_at).toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  order.status === 'confirmed'
                    ? 'bg-blue-100 text-blue-800'
                    : order.status === 'delivered'
                    ? 'bg-green-100 text-green-800'
                    : order.status === 'cancelled'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {order.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Customer Information</h3>
              <div className="text-gray-600">
                <p>{(order as any).organization_name}</p>
                <p>{(order as any).contact_person_name}</p>
                <p>{(order as any).customer_email}</p>
                <p>{(order as any).customer_phone}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Shipping Address</h3>
              <div className="text-gray-600">
                <p>{order.shipping_address.contact_name}</p>
                <p>{order.shipping_address.phone}</p>
                <p>{order.shipping_address.address_line_1}</p>
                {order.shipping_address.address_line_2 && (
                  <p>{order.shipping_address.address_line_2}</p>
                )}
                <p>
                  {order.shipping_address.city}, {order.shipping_address.state}{' '}
                  {order.shipping_address.postal_code}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="mt-6 pt-6 border-t">
            <h3 className="font-semibold text-gray-900 mb-2">Payment Information</h3>
            <div className="space-y-2 text-gray-600">
              <p>
                <span className="font-medium">Payment Type:</span>{' '}
                {order.payment_type === 'razorpay' && 'Online Payment (Razorpay)'}
                {order.payment_type === 'credit' && 'Credit Account'}
                {order.payment_type === 'bank_transfer' && 'Bank Transfer'}
              </p>
              <p>
                <span className="font-medium">Payment Status:</span>{' '}
                <span
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    order.payment_status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : order.payment_status === 'failed'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {order.payment_status}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Bank Transfer Payment Proof */}
        {order.payment_type === 'bank_transfer' && order.bank_transfer_proof_url && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Proof</h2>
            <div className="mb-4">
              <img
                src={order.bank_transfer_proof_url}
                alt="Payment Proof"
                className="max-w-md border rounded"
              />
            </div>
            {order.status === 'pending' && order.payment_status === 'pending' && (
              <button
                onClick={handleConfirmBankTransfer}
                disabled={confirmingBankTransfer}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
              >
                {confirmingBankTransfer ? 'Confirming...' : 'Confirm Payment Received'}
              </button>
            )}
          </div>
        )}

        {/* Status Update */}
        {canUpdateStatus && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Update Order Status</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>

              {newStatus === 'shipped' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tracking Number *
                  </label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleStatusUpdate}
                disabled={updating || newStatus === order.status}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Update Status'}
              </button>

              {canCancel && (
                <button
                  onClick={() => setShowCancelModal(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Cancel Order
                </button>
              )}
            </div>
          </div>
        )}

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Items</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b pb-4">
                <div>
                  <h3 className="font-medium text-gray-900">{item.product_name}</h3>
                  <p className="text-sm text-gray-600">
                    SKU: {item.sku} | {item.pack_size}
                  </p>
                  <p className="text-sm text-gray-600">
                    ₹{Number(item.unit_price).toFixed(2)} + GST ({item.gst_rate}%)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-600">Qty: {item.quantity}</p>
                  <p className="font-medium text-gray-900">
                    ₹{Number(item.line_total).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>GST</span>
              <span>₹{Number(order.gst_amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>
                {order.shipping_charge === 0
                  ? 'FREE'
                  : `₹${Number(order.shipping_charge).toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
              <span>Total</span>
              <span>₹{Number(order.total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancel Order</h3>
              <p className="text-gray-600 mb-4">
                Are you sure you want to cancel this order? Stock will be restored.
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cancellation Reason
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={3}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                />
              </div>
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
                <button
                  onClick={handleCancelOrder}
                  disabled={updating}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {updating ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
