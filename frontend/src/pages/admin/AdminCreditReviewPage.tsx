import { useState, useEffect } from 'react';
import { toast } from '../../lib/toast';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Building2,
  Mail,
  X,
} from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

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
      toast.success('Order approved successfully');
      loadOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to approve order');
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
      toast.success('Order rejected successfully');
      setShowRejectModal(false);
      setRejectionReason('');
      loadOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to reject order');
    } finally {
      setProcessing(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-amber-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading credit reviews...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Credit Review Queue</h1>
              <p className="text-sm text-gray-600">
                Orders that exceed customer credit limits and require approval
              </p>
            </div>
          </div>
        </div>

        {orders.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">All Caught Up!</h3>
              <p className="text-gray-600">No orders pending credit review</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Card key={order.id} className="shadow-lg border-2 border-amber-200 hover:shadow-xl transition">
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          Order #{order.order_number}
                        </h3>
                        <Badge variant="warning" className="flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          NEEDS REVIEW
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {new Date(order.created_at).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                    <div className="text-left md:text-right">
                      <div className="text-2xl md:text-3xl font-bold text-gray-900">
                        {formatCurrency(order.total)}
                      </div>
                      <Card className="inline-block mt-2 border-2 border-red-200 bg-gradient-to-r from-red-50 to-red-100">
                        <CardContent className="p-2">
                          <div className="text-xs text-red-700 font-medium">
                            Over Limit: <span className="font-bold">{formatCurrency(order.over_limit_amount)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Customer & Credit Info */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {/* Customer Info */}
                    <Card className="border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-white">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Building2 className="w-4 h-4 text-teal-600" />
                          <h4 className="text-xs font-semibold text-gray-700 uppercase">Customer</h4>
                        </div>
                        <p className="font-semibold text-gray-900 mb-1">{order.organization_name}</p>
                        <p className="text-sm text-gray-600">{order.contact_person_name}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-600 mt-2">
                          <Mail className="w-3 h-3" />
                          <span className="truncate">{order.email}</span>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Credit Info */}
                    <Card className="border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <CreditCard className="w-4 h-4 text-indigo-600" />
                          <h4 className="text-xs font-semibold text-gray-700 uppercase">Credit Account</h4>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-gray-600">Credit Limit</p>
                            <p className="font-bold text-gray-900">{formatCurrency(order.credit_limit)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Available Credit</p>
                            <p className="font-bold text-green-600">{formatCurrency(order.available_credit)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Over Limit Alert */}
                    <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-white">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                          <h4 className="text-xs font-semibold text-gray-700 uppercase">Over Limit</h4>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-gray-600">Order Total</p>
                            <p className="font-semibold text-gray-900">{formatCurrency(order.total)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Exceeds By</p>
                            <p className="font-bold text-red-600 text-lg">{formatCurrency(order.over_limit_amount)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={() => navigate(`/admin/orders/${order.id}`)}
                      variant="outline"
                      className="border-2"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    <Button
                      onClick={() => handleApprove(order.id)}
                      disabled={processing === order.id}
                      className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
                    >
                      {processing === order.id ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Approving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve Order
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => handleRejectClick(order.id)}
                      disabled={processing === order.id}
                      className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-md w-full shadow-2xl">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                    <XCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Reject Order</h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Please provide a reason for rejecting this order:
                </p>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  placeholder="e.g., Customer has exceeded credit limit significantly..."
                  className="block w-full rounded-lg border-2 border-gray-300 focus:border-red-500 focus:ring-red-500 px-3 py-2 mb-4"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    onClick={() => {
                      setShowRejectModal(false);
                      setRejectionReason('');
                    }}
                    variant="outline"
                    className="border-2"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    onClick={handleRejectConfirm}
                    disabled={!rejectionReason.trim() || processing !== null}
                    className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
                  >
                    {processing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Rejecting...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 mr-2" />
                        Confirm Reject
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
