import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Package, Mail, ArrowRight, ShoppingBag } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
          <span>/</span>
          <Link to="/cart" className="hover:text-teal-600 transition cursor-pointer">Cart</Link>
          <span>/</span>
          <Link to="/checkout" className="hover:text-teal-600 transition cursor-pointer">Checkout</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">Confirmation</span>
        </div>

        <Card className="shadow-xl border-2 border-green-200">
          <CardContent className="p-6 md:p-10 text-center">
            {/* Success Icon */}
            <div className="mb-6">
              <div className="mx-auto w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center animate-[bounce_1s_ease-in-out_1]">
                <CheckCircle2 className="w-12 h-12 md:w-14 md:h-14 text-green-600" />
              </div>
            </div>

            {/* Success Message */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Order Confirmed!
            </h1>
            <p className="text-base md:text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Thank you for your order. Your order has been successfully placed and is being processed.
            </p>

            {/* Order Number Card */}
            <Card className="bg-gradient-to-br from-teal-50 to-indigo-50 border-2 border-teal-200 mb-8">
              <CardContent className="p-6">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600 mb-2">
                  <Package className="w-4 h-4" />
                  <span>Order Number</span>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-teal-600 font-mono tracking-wider">
                  {orderNumber}
                </p>
              </CardContent>
            </Card>

            {/* Information Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 text-left">
              <Card className="border-2 border-gray-200 hover:border-teal-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Email Confirmation</h3>
                      <p className="text-sm text-gray-600">
                        A confirmation email has been sent to your registered email address
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-gray-200 hover:border-teal-300 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Track Your Order</h3>
                      <p className="text-sm text-gray-600">
                        You can track your order status in your order history
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* What's Next Section */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-6 mb-8">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-center gap-2">
                <Badge className="bg-amber-500">Next Steps</Badge>
              </h3>
              <ul className="text-left space-y-2 text-sm text-gray-700 max-w-md mx-auto">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Your order is being prepared for shipment</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>You'll receive tracking details via email once shipped</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Estimated delivery: 3-5 business days</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate('/orders')}
                size="lg"
                className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 shadow-lg"
              >
                <Package className="w-5 h-5 mr-2" />
                View Order History
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                onClick={() => navigate('/products')}
                variant="outline"
                size="lg"
                className="border-2 border-teal-600 text-teal-700 hover:bg-teal-50"
              >
                <ShoppingBag className="w-5 h-5 mr-2" />
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
