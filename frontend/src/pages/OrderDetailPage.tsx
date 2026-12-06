import { useState, useEffect } from 'react';
import { toast } from '../lib/toast';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Calendar,
  MapPin,
  CreditCard,
  ArrowLeft,
  RefreshCw,
  Phone,
  ShoppingBag,
  Truck
} from 'lucide-react';
import { orderService, Order, OrderItem } from '../services/order.service';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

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

      toast.error(message);
      navigate('/cart');
    } catch (error: any) {
      console.error('Failed to reorder:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to reorder');
    } finally {
      setReordering(false);
    }
  };

  const getStatusVariant = (status: string): 'default' | 'success' | 'warning' | 'error' => {
    if (status === 'delivered') return 'success';
    if (status === 'cancelled') return 'error';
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
            <p className="text-gray-600 font-medium">Loading order details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-gray-400" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Order Not Found</h1>
            <p className="text-gray-600 mb-8">The order you're looking for doesn't exist or you don't have access to it.</p>
            <Button
              onClick={() => navigate('/orders')}
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Orders
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb & Actions */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <Link to="/orders" className="hover:text-teal-600 transition cursor-pointer">My Orders</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">#{order.order_number}</span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <Button
              onClick={() => navigate('/orders')}
              variant="ghost"
              className="hover:bg-teal-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Orders
            </Button>
            <Button
              onClick={handleReorder}
              disabled={reordering}
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600"
            >
              {reordering ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Reordering...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reorder All Items
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Order Header Card */}
        <Card className="shadow-xl mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                  <Package className="w-8 h-8 text-teal-600" />
                  Order #{order.order_number}
                </h1>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Placed on{' '}
                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant={getStatusVariant(order.status)} className="text-sm">
                  {getStatusLabel(order.status)}
                </Badge>
                <Badge variant={getPaymentStatusVariant(order.payment_status)} className="text-sm">
                  <CreditCard className="w-3 h-3 mr-1" />
                  {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping & Payment Info */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Shipping Address */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-teal-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Shipping Address</h3>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1 ml-12">
                      <p className="font-medium text-gray-900">{order.shipping_address.contact_name}</p>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3 h-3" />
                        <span>{order.shipping_address.phone}</span>
                      </div>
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

                  {/* Payment Information */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-indigo-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Payment Information</h3>
                    </div>
                    <div className="text-sm space-y-2 ml-12">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Method:</span>
                        <span className="font-medium text-gray-900">
                          {order.payment_type === 'razorpay' ? 'Razorpay' : order.payment_type === 'credit' ? 'Credit Account' : 'Bank Transfer'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <Badge variant={getPaymentStatusVariant(order.payment_status)} className="text-xs">
                          {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                        </Badge>
                      </div>
                      {order.razorpay_payment_id && (
                        <div className="pt-2 border-t border-gray-200">
                          <p className="text-xs text-gray-500">Payment ID:</p>
                          <p className="text-xs font-mono text-gray-900 break-all">{order.razorpay_payment_id}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <ShoppingBag className="w-5 h-5 text-teal-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Order Items</h2>
                  <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100 ml-auto">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                  </Badge>
                </div>

                <div className="space-y-4">
                  {items.map((item) => (
                    <Card key={item.id} className="border-2 border-gray-200">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          {/* Product Image Placeholder */}
                          <div className="w-20 h-20 bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                            <Package className="w-10 h-10 text-teal-400 opacity-30" />
                          </div>

                          {/* Product Details */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 mb-1">{item.product_name}</h3>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600 mb-2">
                              <span className="font-mono">SKU: {item.sku}</span>
                              <span>•</span>
                              <span>{item.pack_size}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="text-sm text-gray-600">
                                <span>₹{Number(item.unit_price).toFixed(2)} + GST ({item.gst_rate}%)</span>
                                <span className="mx-2">×</span>
                                <span className="font-medium">Qty: {item.quantity}</span>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-teal-600">
                                  ₹{Number(item.line_total).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="shadow-xl sticky top-24">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Truck className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-xl font-semibold text-gray-900">Order Summary</h2>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium">₹{Number(order.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>GST</span>
                    <span className="font-medium">₹{Number(order.gst_amount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Shipping</span>
                    <span>
                      {order.shipping_charge === 0 ? (
                        <Badge variant="success" className="text-xs">FREE</Badge>
                      ) : (
                        <span className="font-medium">₹{Number(order.shipping_charge).toFixed(2)}</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="border-t-2 border-gray-200 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-teal-600">
                      ₹{Number(order.total).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
