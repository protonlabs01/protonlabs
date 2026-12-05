import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  Home,
  CreditCard,
  Package,
  ShoppingBag,
  Heart,
  TrendingUp,
  AlertCircle,
  Building2,
  Mail,
  User,
  LogOut,
  ArrowRight
} from 'lucide-react';
import { accountService, CreditInfo } from '../services/account.service';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export function Dashboard() {
  const { user, customer, logout } = useAuth();
  const navigate = useNavigate();
  const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);

  useEffect(() => {
    loadCreditInfo();
  }, []);

  const loadCreditInfo = async () => {
    try {
      const data = await accountService.getCreditInfo();
      setCreditInfo(data);
    } catch (error) {
      console.error('Failed to load credit info:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatPaymentTerms = (terms: string | null) => {
    if (!terms) return 'N/A';
    return terms.replace('net_', 'Net ') + ' days';
  };

  const creditUtilization = creditInfo?.credit_limit
    ? ((creditInfo.outstanding_balance / creditInfo.credit_limit) * 100).toFixed(0)
    : 0;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Dashboard</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 flex items-center gap-3">
              <Home className="w-8 h-8 text-teal-600" />
              Dashboard
            </h1>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-2 border-red-600 text-red-700 hover:bg-red-50 self-start sm:self-auto"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Welcome Card */}
        <Card className="shadow-xl mb-6 border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-indigo-50">
          <CardContent className="p-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">
              Welcome back, {customer?.organizationName}!
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Organization</p>
                    <p className="font-medium text-gray-900">{customer?.organizationName}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Credit Account</p>
                    <Badge variant={customer?.hasCredit ? 'success' : 'default'}>
                      {customer?.hasCredit ? 'Active' : 'Not Active'}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Role</p>
                    <p className="font-medium text-gray-900 capitalize">{user?.role}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credit Account Card */}
        {creditInfo && creditInfo.has_credit && (
          <Card className="shadow-xl mb-6">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <CreditCard className="w-6 h-6 text-teal-600" />
                <h2 className="text-xl font-bold text-gray-900">Credit Account</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {/* Credit Limit */}
                <Card className="border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-gray-600">Credit Limit</p>
                      <TrendingUp className="w-4 h-4 text-indigo-600" />
                    </div>
                    <p className="text-2xl font-bold text-indigo-600">
                      ₹{creditInfo.credit_limit.toFixed(2)}
                    </p>
                  </CardContent>
                </Card>

                {/* Available Credit */}
                <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-green-100">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-gray-600">Available Credit</p>
                      <CreditCard className="w-4 h-4 text-green-600" />
                    </div>
                    <p className="text-2xl font-bold text-green-600">
                      ₹{creditInfo.available_credit.toFixed(2)}
                    </p>
                  </CardContent>
                </Card>

                {/* Outstanding Balance */}
                <Card className="border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-gray-600">Outstanding</p>
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                    </div>
                    <p className="text-2xl font-bold text-amber-600">
                      ₹{creditInfo.outstanding_balance.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">{creditUtilization}% utilized</p>
                  </CardContent>
                </Card>

                {/* Payment Terms */}
                <Card className="border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-gray-600">Payment Terms</p>
                      <Package className="w-4 h-4 text-gray-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatPaymentTerms(creditInfo.payment_terms)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Low Credit Warning */}
              {creditInfo.available_credit < creditInfo.credit_limit * 0.2 && (
                <Card className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-amber-900 mb-1">Low Credit Warning</p>
                        <p className="text-sm text-amber-800">
                          Your available credit is running low. Please clear outstanding invoices or
                          contact us to increase your limit.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Browse Products */}
            <Card
              onClick={() => navigate('/products')}
              className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-teal-500"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Browse Products
                  <ArrowRight className="w-5 h-5 text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">
                  View our complete catalog of chemical products
                </p>
              </CardContent>
            </Card>

            {/* My Orders */}
            <Card
              onClick={() => navigate('/orders')}
              className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-indigo-500"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Package className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  My Orders
                  <ArrowRight className="w-5 h-5 text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">
                  View your order history and track shipments
                </p>
              </CardContent>
            </Card>

            {/* My Favorites */}
            <Card
              onClick={() => navigate('/favorites')}
              className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-red-500"
            >
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-br from-red-100 to-pink-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  My Favorites
                  <ArrowRight className="w-5 h-5 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">
                  View and manage your saved products
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
