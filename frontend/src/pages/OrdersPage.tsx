import { useState, useEffect } from 'react';
import { toast } from '../lib/toast';
import { useNavigate, Link } from 'react-router-dom';
import {
  Package,
  Calendar,
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowRight,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { orderService, Order } from '../services/order.service';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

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

      toast.error(message);
      navigate('/cart');
    } catch (error: any) {
      console.error('Failed to reorder:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to reorder');
    } finally {
      setReordering(null);
    }
  };

  const getStatusVariant = (status: string): 'default' | 'success' | 'warning' | 'error' => {
    if (status === 'delivered') return 'success';
    if (status === 'cancelled' || status === 'failed') return 'error';
    if (status === 'pending' || status === 'pending_credit_review') return 'warning';
    return 'default';
  };

  const getStatusLabel = (status: string) => {
    if (status === 'pending_credit_review') {
      return 'Pending Credit Review';
    }
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getPaymentStatusVariant = (status: string): 'default' | 'success' | 'warning' | 'error' => {
    if (status === 'paid') return 'success';
    if (status === 'failed') return 'error';
    if (status === 'pending') return 'warning';
    return 'default';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading orders...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (orders.length === 0) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-teal-600" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">No Orders Yet</h1>
            <p className="text-gray-600 mb-8">You haven't placed any orders yet. Start shopping to see your orders here.</p>
            <Button
              onClick={() => navigate('/products')}
              size="lg"
              className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600"
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              Start Shopping
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">My Orders</span>
          </div>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 flex items-center gap-3">
              <Package className="w-8 h-8 text-teal-600" />
              My Orders
            </h1>
            <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </Badge>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                {/* Order Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1">
                      Order #{order.order_number}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                    <p className="text-xl md:text-2xl font-bold text-teal-600">
                      ₹{Number(order.total).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant={getStatusVariant(order.status)}>
                    {getStatusLabel(order.status)}
                  </Badge>
                  <Badge variant={getPaymentStatusVariant(order.payment_status)}>
                    <CreditCard className="w-3 h-3 mr-1" />
                    {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                  </Badge>
                </div>

                {/* Credit Review Alert */}
                {order.status === 'pending_credit_review' && (
                  <Card className="mb-4 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-amber-900 mb-1">Pending Credit Review</p>
                          <p className="text-sm text-amber-800">
                            This order exceeds your available credit limit and is pending admin approval.
                            You will be notified once the review is complete.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Order Details */}
                <div className="border-t border-gray-200 pt-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Shipping Address */}
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-2">
                        <MapPin className="w-4 h-4 text-teal-600" />
                        <span>Shipping To:</span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p className="font-medium text-gray-900">
                          {order.shipping_address.contact_name}
                        </p>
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

                    {/* Price Breakdown */}
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-2">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        <span>Price Breakdown:</span>
                      </div>
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between text-gray-600">
                          <span>Subtotal:</span>
                          <span className="font-medium">₹{Number(order.subtotal).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>GST:</span>
                          <span className="font-medium">₹{Number(order.gst_amount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Shipping:</span>
                          <span className="font-medium">
                            {order.shipping_charge === 0 ? (
                              <Badge variant="success" className="text-xs">FREE</Badge>
                            ) : (
                              `₹${Number(order.shipping_charge).toFixed(2)}`
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => navigate(`/orders/${order.id}`)}
                    variant="outline"
                    className="flex-1 border-2 border-teal-600 text-teal-700 hover:bg-teal-50"
                  >
                    View Details
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Button
                    onClick={() => handleReorder(order.id, order.order_number)}
                    disabled={reordering === order.id}
                    className="flex-1 bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600"
                  >
                    {reordering === order.id ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Reordering...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Reorder
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
