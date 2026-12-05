import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  AlertTriangle,
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  ClipboardList,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { adminService } from '../services/admin.service';
import { AdminLayout } from '../components/AdminLayout';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

export function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [creditReviewCount, setCreditReviewCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);

  useEffect(() => {
    loadCreditReviewCount();
    loadLowStockProducts();
  }, []);

  const loadCreditReviewCount = async () => {
    try {
      const data = await adminService.getCreditReviewOrders();
      setCreditReviewCount(data.count);
    } catch (error) {
      console.error('Failed to load credit review count:', error);
    }
  };

  const loadLowStockProducts = async () => {
    try {
      const data = await adminService.getLowStockProducts();
      setLowStockCount(data.count);
      setLowStockProducts(data.products.slice(0, 5)); // Top 5 low-stock items
    } catch (error) {
      console.error('Failed to load low-stock products:', error);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Welcome Card */}
        <Card className="shadow-lg mb-6 border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-indigo-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-indigo-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Welcome back, Admin!</h2>
                <p className="text-gray-600">{user?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alerts Section */}
        <div className="space-y-4 mb-6">
          {/* Credit Review Alert */}
          {creditReviewCount > 0 && (
            <Card className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-amber-900 mb-1">Credit Review Required</h3>
                    <p className="text-sm text-amber-800">
                      <span className="font-bold">{creditReviewCount}</span> order{creditReviewCount > 1 ? 's' : ''} pending credit approval
                    </p>
                  </div>
                  <Button
                    onClick={() => navigate('/admin/credit-review')}
                    className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-md"
                  >
                    Review Now
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Low Stock Alert */}
          {lowStockCount > 0 && (
            <Card className="border-2 border-red-200 bg-gradient-to-r from-red-50 to-red-100 shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-red-900 mb-1">Low Stock Alert</h3>
                    <p className="text-sm text-red-800 mb-3">
                      <span className="font-bold">{lowStockCount}</span> product{lowStockCount > 1 ? 's' : ''} running low on stock
                    </p>
                    {lowStockProducts.length > 0 && (
                      <div className="space-y-1">
                        {lowStockProducts.map((product) => (
                          <div key={product.id} className="flex items-center gap-2 text-sm text-red-700">
                            <Badge variant="error" className="font-mono">
                              {product.stock_quantity}
                            </Badge>
                            <span className="font-medium">{product.name}</span>
                            <span className="text-red-600">(min: {product.low_stock_threshold})</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={() => navigate('/admin/products')}
                    variant="outline"
                    className="border-2 border-red-600 text-red-700 hover:bg-red-50"
                  >
                    Manage Stock
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Product Management */}
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-teal-500">
              <CardContent className="p-6" onClick={() => navigate('/admin/products')}>
                <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Package className="w-6 h-6 text-teal-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Product Management
                  <ArrowRight className="w-5 h-5 text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">Manage products, inventory, and categories</p>
              </CardContent>
            </Card>

            {/* Order Management */}
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-indigo-500">
              <CardContent className="p-6" onClick={() => navigate('/admin/orders')}>
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ShoppingCart className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Order Management
                  <ArrowRight className="w-5 h-5 text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">View and manage customer orders</p>
              </CardContent>
            </Card>

            {/* Customer Management */}
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-amber-500">
              <CardContent className="p-6" onClick={() => navigate('/admin/customers')}>
                <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Customer Management
                  <ArrowRight className="w-5 h-5 text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">Manage customer accounts and credit approvals</p>
              </CardContent>
            </Card>

            {/* Receive Inventory */}
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-green-500">
              <CardContent className="p-6" onClick={() => navigate('/admin/inventory/receive')}>
                <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Receive Inventory
                  <ArrowRight className="w-5 h-5 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">Record incoming stock from suppliers</p>
              </CardContent>
            </Card>

            {/* Inventory Receipts */}
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-purple-500">
              <CardContent className="p-6" onClick={() => navigate('/admin/inventory/receipts')}>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ClipboardList className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Inventory Receipts
                  <ArrowRight className="w-5 h-5 text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">View inventory receipt history</p>
              </CardContent>
            </Card>

            {/* Stock Adjustments */}
            <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 hover:border-blue-500">
              <CardContent className="p-6" onClick={() => navigate('/admin/inventory/adjustments')}>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Warehouse className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center justify-between">
                  Stock Adjustments
                  <ArrowRight className="w-5 h-5 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-600">Adjust stock levels and view adjustment history</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
