import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { orderService, Order, OrderItem } from '../services/order.service';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    if (!id) return;
    try {
      const data = await orderService.getOrderDetails(parseInt(id));
      setOrder(data.order);
      setItems(data.items);
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = async () => {
    if (!order || reordering) return;

    if (!confirm(`Add all items from this order to cart?`)) {
      return;
    }

    setReordering(true);
    try {
      const result = await orderService.reorder(order.id);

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
      setReordering(false);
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
          <div className="text-center">
            <p className="text-gray-600 mb-4">Order not found</p>
            <Link to="/orders" className="text-blue-600 hover:underline">
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex justify-between items-center">
          <Link to="/orders" className="text-blue-600 hover:underline">
            ← Back to Orders
          </Link>
          <button
            onClick={handleReorder}
            disabled={reordering}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
          >
            {reordering ? 'Reordering...' : 'Reorder All Items'}
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Order #{order.order_number}
              </h1>
              <p className="text-gray-600">
                Placed on{' '}
                {new Date(order.created_at).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div className="text-right">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  order.status === 'confirmed'
                    ? 'bg-blue-100 text-blue-800'
                    : order.status === 'delivered'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
                <p>{order.shipping_address.country}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Payment Information</h3>
              <div className="text-gray-600">
                <p>
                  Method: {order.payment_type === 'razorpay' ? 'Razorpay' : order.payment_type}
                </p>
                <p>
                  Status:{' '}
                  <span
                    className={
                      order.payment_status === 'paid'
                        ? 'text-green-600 font-medium'
                        : 'text-yellow-600 font-medium'
                    }
                  >
                    {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                  </span>
                </p>
                {order.razorpay_payment_id && (
                  <p className="text-sm">Payment ID: {order.razorpay_payment_id}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Items</h2>

          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b pb-4">
                <div className="flex-1">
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
      </div>
    </div>
  );
}
