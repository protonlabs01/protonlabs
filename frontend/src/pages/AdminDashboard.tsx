import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { adminService } from '../services/admin.service';

export function AdminDashboard() {
  const { user, logout } = useAuth();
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

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        <div className="bg-white shadow-sm rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Welcome, Admin!</h2>
          <div className="text-gray-600">
            <p className="mb-2">
              <strong>Email:</strong> {user?.email}
            </p>
            <p>
              <strong>Role:</strong> {user?.role}
            </p>
          </div>
        </div>

        {/* Credit Review Alert */}
        {creditReviewCount > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-yellow-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm text-yellow-700">
                  <strong>{creditReviewCount}</strong> order{creditReviewCount > 1 ? 's' : ''}{' '}
                  pending credit review
                </p>
              </div>
              <button
                onClick={() => navigate('/admin/credit-review')}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm font-medium"
              >
                Review Now
              </button>
            </div>
          </div>
        )}

        {/* Low Stock Alert */}
        {lowStockCount > 0 && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-red-800">Low Stock Alert</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>
                    <strong>{lowStockCount}</strong> product{lowStockCount > 1 ? 's' : ''} running
                    low on stock
                  </p>
                  {lowStockProducts.length > 0 && (
                    <ul className="mt-2 list-disc list-inside space-y-1">
                      {lowStockProducts.map((product) => (
                        <li key={product.id}>
                          {product.name} - <strong>{product.stock_quantity}</strong> remaining
                          (threshold: {product.low_stock_threshold})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <Link
                to="/admin/products"
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
              >
                Manage Stock
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            to="/admin/products"
            className="bg-white shadow-sm rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Product Management</h3>
            <p className="text-gray-600">Manage products, inventory, and categories</p>
          </Link>

          <Link
            to="/admin/orders"
            className="bg-white shadow-sm rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Order Management</h3>
            <p className="text-gray-600">View and manage customer orders</p>
          </Link>

          <Link
            to="/admin/customers"
            className="bg-white shadow-sm rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Customer Management</h3>
            <p className="text-gray-600">Manage customer accounts and credit approvals</p>
          </Link>

          <Link
            to="/admin/inventory/receive"
            className="bg-white shadow-sm rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Receive Inventory</h3>
            <p className="text-gray-600">Record incoming stock from suppliers</p>
          </Link>

          <Link
            to="/admin/inventory/receipts"
            className="bg-white shadow-sm rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Inventory Receipts</h3>
            <p className="text-gray-600">View inventory receipt history</p>
          </Link>

          <Link
            to="/admin/inventory/adjustments"
            className="bg-white shadow-sm rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Stock Adjustments</h3>
            <p className="text-gray-600">Adjust stock levels and view adjustment history</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
