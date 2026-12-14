import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScrollToTop } from './components/ScrollToTop';
import { NotFoundPage } from './pages/NotFoundPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { Dashboard } from './pages/Dashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { ProductListPage } from './pages/admin/ProductListPage';
import { ProductFormPage } from './pages/admin/ProductFormPage';
import { CategoryManagementPage } from './pages/admin/CategoryManagementPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminOrderDetailPage } from './pages/admin/AdminOrderDetailPage';
import { AdminQuotationsPage } from './pages/admin/AdminQuotationsPage';
import { CreateQuotationPage } from './pages/admin/CreateQuotationPage';
import { EditQuotationPage } from './pages/admin/EditQuotationPage';
import { AdminQuotationDetailPage } from './pages/admin/AdminQuotationDetailPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { RecordPaymentPage } from './pages/admin/RecordPaymentPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminCustomerDetailPage } from './pages/admin/AdminCustomerDetailPage';
import { AdminCreditReviewPage } from './pages/admin/AdminCreditReviewPage';
import { AdminInventoryReceivePage } from './pages/admin/AdminInventoryReceivePage';
import { AdminInventoryReceiptsPage } from './pages/admin/AdminInventoryReceiptsPage';
import { AdminStockAdjustmentPage } from './pages/admin/AdminStockAdjustmentPage';
import { BulkOperationsPage } from './pages/admin/BulkOperationsPage';
import { AdminTestimonialsPage } from './pages/admin/AdminTestimonialsPage';
import { PaymentDemo } from './pages/PaymentDemo';

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <Toaster position="bottom-left" richColors closeButton />
            <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/payment-demo" element={<PaymentDemo />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute requireRole="customer">
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:orderNumber"
            element={
              <ProtectedRoute requireRole="customer">
                <OrderConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute requireRole="customer">
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute requireRole="customer">
                <OrderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute requireRole="customer">
                <FavoritesPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireRole="customer">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute requireRole="admin">
                <ProductListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products/new"
            element={
              <ProtectedRoute requireRole="admin">
                <ProductFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products/:id/edit"
            element={
              <ProtectedRoute requireRole="admin">
                <ProductFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute requireRole="admin">
                <CategoryManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders/:id"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminOrderDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/quotations"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminQuotationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/quotations/create"
            element={
              <ProtectedRoute requireRole="admin">
                <CreateQuotationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/quotations/:id/edit"
            element={
              <ProtectedRoute requireRole="admin">
                <EditQuotationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/quotations/:id"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminQuotationDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminPaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payments/record/:invoiceId"
            element={
              <ProtectedRoute requireRole="admin">
                <RecordPaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminCustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/customers/:id"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminCustomerDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/credit-review"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminCreditReviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventory/receive"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminInventoryReceivePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventory/receipts"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminInventoryReceiptsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventory/adjustments"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminStockAdjustmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bulk-operations"
            element={
              <ProtectedRoute requireRole="admin">
                <BulkOperationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/testimonials"
            element={
              <ProtectedRoute requireRole="admin">
                <AdminTestimonialsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Catch-all Route */}
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </CartProvider>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
