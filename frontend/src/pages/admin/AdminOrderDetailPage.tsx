import { useState, useEffect } from 'react';
import { toast } from '../../lib/toast';
import { useParams } from 'react-router-dom';
import {
  ShoppingCart,
  User,
  MapPin,
  CreditCard,
  Package,
  TrendingUp,
  Truck,
  CheckCircle,
  XCircle,
  Edit,
  Image,
  AlertTriangle,
  X,
  Receipt,
  Search,
} from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { Order, OrderItem } from '../../services/order.service';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';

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
      toast.success('Bank transfer confirmed! Order status updated to confirmed.');
      loadOrder();
    } catch (error: any) {
      console.error('Failed to confirm bank transfer:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to confirm bank transfer');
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
      toast.warning('Tracking number is required for shipped status');
      return;
    }

    setUpdating(true);
    try {
      await adminService.updateOrderStatus(order.id, newStatus, trackingNumber);
      toast.error('Order status updated successfully');
      loadOrder();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;

    setUpdating(true);
    try {
      await adminService.cancelOrder(order.id, cancelReason);
      toast.error('Order cancelled successfully');
      setShowCancelModal(false);
      loadOrder();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to cancel order');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusVariant = (status: string): 'success' | 'warning' | 'error' | 'default' => {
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

  const getPaymentStatusVariant = (status: string): 'success' | 'warning' | 'error' => {
    if (status === 'paid') return 'success';
    if (status === 'failed') return 'error';
    return 'warning';
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading order...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Order not found</h3>
          <p className="text-sm text-gray-600">The order you're looking for doesn't exist</p>
        </div>
      </AdminLayout>
    );
  }

  const canUpdateStatus = order.status !== 'cancelled' && !order.cancelled_at;
  const canCancel = !order.shipped_at && !order.cancelled_at;

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Order #{order.order_number}
                </h1>
                <p className="text-sm text-gray-600">
                  {new Date(order.created_at).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
            </div>
            <Badge variant={getStatusVariant(order.status)} className="text-base px-4 py-2 capitalize">
              {order.status}
            </Badge>
          </div>
        </div>

        {/* Customer & Shipping Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Customer Information */}
          <Card className="shadow-lg border-2 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900">Customer Information</h3>
              </div>
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-gray-900">{(order as any).organization_name}</p>
                <p className="text-gray-700">{(order as any).contact_person_name}</p>
                <p className="text-gray-600">{(order as any).customer_email}</p>
                <p className="text-gray-600">{(order as any).customer_phone}</p>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card className="shadow-lg border-2 border-indigo-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900">Shipping Address</h3>
              </div>
              <div className="text-sm text-gray-700 leading-relaxed">
                <p className="font-semibold">{order.shipping_address.contact_name}</p>
                <p className="text-gray-600">{order.shipping_address.phone}</p>
                <p className="mt-2">{order.shipping_address.address_line_1}</p>
                {order.shipping_address.address_line_2 && (
                  <p>{order.shipping_address.address_line_2}</p>
                )}
                <p>
                  {order.shipping_address.city}, {order.shipping_address.state}{' '}
                  {order.shipping_address.postal_code}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Information */}
        <Card className="shadow-lg mb-6 border-2 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-bold text-gray-900">Payment Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Type</p>
                <p className="font-semibold text-gray-900 capitalize">
                  {order.payment_type === 'razorpay' && 'Online Payment (Razorpay)'}
                  {order.payment_type === 'credit' && 'Credit Account'}
                  {order.payment_type === 'bank_transfer' && 'Bank Transfer'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                <Badge variant={getPaymentStatusVariant(order.payment_status)} className="capitalize">
                  {order.payment_status}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bank Transfer Payment Proof */}
        {order.payment_type === 'bank_transfer' && order.bank_transfer_proof_url && (
          <Card className="shadow-lg mb-6 border-2 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Image className="w-5 h-5 text-purple-600" />
                <h2 className="text-xl font-bold text-gray-900">Payment Proof</h2>
              </div>
              <div className="mb-4">
                <img
                  src={order.bank_transfer_proof_url}
                  alt="Payment Proof"
                  className="max-w-md border-2 border-gray-200 rounded-lg"
                />
              </div>
              {order.status === 'pending' && order.payment_status === 'pending' && (
                <Button
                  onClick={handleConfirmBankTransfer}
                  disabled={confirmingBankTransfer}
                  className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                >
                  {confirmingBankTransfer ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Confirm Payment Received
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Status Update */}
        {canUpdateStatus && (
          <Card className="shadow-lg mb-6 border-2 border-amber-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Edit className="w-5 h-5 text-amber-600" />
                <h2 className="text-xl font-bold text-gray-900">Update Order Status</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-gray-500" />
                      New Status
                    </div>
                  </label>
                  <Select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    icon={<TrendingUp className="w-4 h-4" />}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </Select>
                </div>

                {newStatus === 'shipped' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-gray-500" />
                        Tracking Number <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Enter tracking number"
                      className="border-2 focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={handleStatusUpdate}
                  disabled={updating || newStatus === order.status}
                  className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                >
                  {updating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Update Status
                    </>
                  )}
                </Button>

                {canCancel && (
                  <Button
                    onClick={() => setShowCancelModal(true)}
                    className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Cancel Order
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Items */}
        <Card className="shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-teal-600" />
              <h2 className="text-xl font-bold text-gray-900">Order Items</h2>
            </div>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 pb-4 border-b last:border-b-0">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.product_name}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      <code className="font-mono bg-gray-100 px-2 py-0.5 rounded mr-2">
                        {item.sku}
                      </code>
                      {item.pack_size}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      ₹{Number(item.unit_price).toFixed(2)} + GST ({item.gst_rate}%)
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-sm text-gray-600">Quantity: <span className="font-semibold">{item.quantity}</span></p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      ₹{Number(item.line_total).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card className="shadow-lg border-2 border-teal-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Receipt className="w-5 h-5 text-teal-600" />
              <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span className="font-semibold">₹{Number(order.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>GST</span>
                <span className="font-semibold">₹{Number(order.gst_amount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span className="font-semibold">
                  {order.shipping_charge === 0
                    ? 'FREE'
                    : `₹${Number(order.shipping_charge).toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t-2 border-gray-200">
                <span>Total</span>
                <span>₹{Number(order.total).toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-md w-full shadow-2xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Cancel Order</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Are you sure you want to cancel this order? Stock will be restored.
                </p>
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Cancellation Reason
                  </label>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    rows={3}
                    placeholder="Enter reason for cancellation..."
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-red-500 focus:ring-red-500"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    onClick={() => setShowCancelModal(false)}
                    variant="outline"
                    className="border-2"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Close
                  </Button>
                  <Button
                    onClick={handleCancelOrder}
                    disabled={updating}
                    className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
                  >
                    {updating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 mr-2" />
                        Confirm Cancel
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
