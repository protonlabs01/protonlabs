import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService, Order } from '../services/order.service';

export function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState<number | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await orderService.getOrders();
      setOrders(data.orders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = async (orderId: number, orderNumber: string) => {
    if (reordering) return;

    if (!confirm(`Add all items from order ${orderNumber} to cart?`)) {
      return;
    }

    setReordering(orderId);
    try {
      const result = await orderService.reorder(orderId);

      let message = `${result.added_count} item(s) added to cart`;
      if (result.skipped_count > 0) {
        message += `\n${result.skipped_count} item(s) unavailable`;
        if (result.unavailable_products.length > 0) {
          message += `:\n- ${result.unavailable_products.join('\n- ')}`;
        }
      }

      alert(message);
      navigate('/cart');
    } catch (error: any) {
      console.error('Failed to reorder:', error);
      alert(error.response?.data?.error?.message || 'Failed to reorder');
    } finally {
      setReordering(null);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      pending_credit_review: 'bg-orange-100 text-orange-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    if (status === 'pending_credit_review') {
      return 'Pending Credit Review';
    }
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getPaymentStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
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

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">No Orders Yet</h1>
            <p className="text-gray-600 mb-8">You haven't placed any orders yet</p>
            <button
              onClick={() => navigate('/products')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Start Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Order #{order.order_number}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Placed on {new Date(order.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      ₹{Number(order.total).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getPaymentStatusColor(
                      order.payment_status
                    )}`}
                  >
                    Payment: {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                  </span>
                </div>

                {order.status === 'pending_credit_review' && (
                  <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded">
                    <p className="text-sm text-orange-800">
                      ⚠️ This order exceeds your available credit limit and is pending admin approval.
                      You will be notified once the review is complete.
                    </p>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Shipping To:</p>
                      <p className="font-medium text-gray-900">
                        {order.shipping_address.contact_name}
                      </p>
                      <p className="text-gray-600">{order.shipping_address.address_line_1}</p>
                      <p className="text-gray-600">
                        {order.shipping_address.city}, {order.shipping_address.state}{' '}
                        {order.shipping_address.postal_code}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-600 mb-2">Subtotal: ₹{Number(order.subtotal).toFixed(2)}</p>
                      <p className="text-gray-600 mb-2">GST: ₹{Number(order.gst_amount).toFixed(2)}</p>
                      <p className="text-gray-600 mb-2">
                        Shipping: {order.shipping_charge === 0 ? 'FREE' : `₹${Number(order.shipping_charge).toFixed(2)}`}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                  <button
                    onClick={() => navigate(`/orders/${order.id}`)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => handleReorder(order.id, order.order_number)}
                    disabled={reordering === order.id}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    {reordering === order.id ? 'Reordering...' : 'Reorder'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
