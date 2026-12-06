import { useState, useEffect } from 'react';
import { toast } from '../../lib/toast';
import {
  Settings,
  Plus,
  Search,
  Package,
  TrendingUp,
  TrendingDown,
  Calendar,
  User,
  FileText,
  AlertCircle,
  CheckCircle,
  X,
} from 'lucide-react';
import { inventoryService, StockAdjustment } from '../../services/inventory.service';
import { productService, Product } from '../../services/product.service';
import { Pagination } from '../../components/Pagination';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export function AdminStockAdjustmentPage() {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAdjustForm, setShowAdjustForm] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  // Form state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const [formData, setFormData] = useState({
    quantity_change: '',
    reason: '',
    notes: '',
  });

  useEffect(() => {
    loadAdjustments();
  }, [pagination.page]);

  // Debounced product search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        const response = await productService.listProducts(1, 10, { search: searchQuery });
        setSearchResults(response.products);
        setShowSearchDropdown(true);
      } catch (error) {
        console.error('Product search failed:', error);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const loadAdjustments = async () => {
    setLoading(true);
    try {
      const response = await inventoryService.listStockAdjustments({
        page: pagination.page,
        limit: 20,
      });

      setAdjustments(response.adjustments || []);
      setPagination({
        page: response.pagination.page,
        totalPages: response.pagination.totalPages,
        total: response.pagination.total,
      });
    } catch (error) {
      console.error('Failed to load adjustments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setSearchQuery(product.name);
    setShowSearchDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProduct) {
      toast.warning('Please select a product');
      return;
    }

    const quantityChange = parseInt(formData.quantity_change);
    if (isNaN(quantityChange) || quantityChange === 0) {
      toast.warning('Please enter a valid quantity change (cannot be zero)');
      return;
    }

    setLoading(true);

    try {
      await inventoryService.adjustStock({
        product_id: selectedProduct.id,
        quantity_change: quantityChange,
        reason: formData.reason,
        notes: formData.notes || undefined,
      });

      toast.success('Stock adjusted successfully!');

      // Reset form
      setFormData({ quantity_change: '', reason: '', notes: '' });
      setSelectedProduct(null);
      setSearchQuery('');
      setShowAdjustForm(false);

      // Reload adjustments
      loadAdjustments();
    } catch (error: any) {
      console.error('Failed to adjust stock:', error);
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Failed to adjust stock');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading && adjustments.length === 0 && !showAdjustForm) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-amber-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading adjustments...</p>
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
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                <Settings className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Stock Adjustments</h1>
                <p className="text-sm text-gray-600">Manual stock corrections and adjustments</p>
              </div>
            </div>
            {!showAdjustForm && (
              <Button
                onClick={() => setShowAdjustForm(true)}
                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adjust Stock
              </Button>
            )}
          </div>
        </div>

        {/* Adjustment Form */}
        {showAdjustForm && (
          <Card className="shadow-lg mb-6 border-2 border-amber-200">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center">
                    <Settings className="w-4 h-4 text-amber-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">New Stock Adjustment</h2>
                </div>
                <Button
                  onClick={() => {
                    setShowAdjustForm(false);
                    setSelectedProduct(null);
                    setSearchQuery('');
                    setFormData({ quantity_change: '', reason: '', notes: '' });
                  }}
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Product Search */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-gray-500" />
                      Product <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <div className="relative">
                    <Input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (!e.target.value) {
                          setSelectedProduct(null);
                        }
                      }}
                      placeholder="Search product..."
                      className="border-2 focus:border-amber-500"
                      required
                    />

                    {showSearchDropdown && searchResults.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                        {searchResults.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => handleSelectProduct(product)}
                            className="w-full px-4 py-2 text-left hover:bg-amber-50 transition"
                          >
                            <div className="font-semibold text-gray-900">{product.name}</div>
                            <div className="text-sm text-gray-600">
                              Stock: <span className="font-semibold">{product.stock_quantity}</span> | SKU: {product.sku}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedProduct && (
                    <Card className="mt-3 border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Package className="w-5 h-5 text-amber-600" />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-amber-900">{selectedProduct.name}</div>
                            <div className="text-sm text-amber-700 mt-1">
                              Current Stock: <span className="font-bold">{selectedProduct.stock_quantity}</span> {selectedProduct.unit_of_measure}
                            </div>
                          </div>
                          <Badge variant="warning">Selected</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Quantity Change */}
                  <div>
                    <label htmlFor="quantity_change" className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-gray-500" />
                        Quantity Change <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="number"
                      id="quantity_change"
                      value={formData.quantity_change}
                      onChange={(e) => setFormData({ ...formData, quantity_change: e.target.value })}
                      placeholder="e.g. -5 or +10"
                      className="border-2 focus:border-amber-500"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Use - for reduction, + for increase</p>
                  </div>

                  {/* Reason */}
                  <div>
                    <label htmlFor="reason" className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-gray-500" />
                        Reason <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      id="reason"
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      placeholder="e.g. Damaged stock"
                      className="border-2 focus:border-amber-500"
                      required
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label htmlFor="notes" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-500" />
                      Notes (Optional)
                    </div>
                  </label>
                  <textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                    placeholder="Additional details..."
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-amber-500 focus:ring-amber-500"
                  />
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={loading || !selectedProduct}
                  className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 h-12"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Adjusting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Adjust Stock
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Adjustments History */}
        <Card className="shadow-lg">
          <CardContent className="p-0">
            <div className="px-6 py-4 border-b bg-gray-50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  Adjustment History
                </h2>
                <Badge variant="default" className="ml-auto bg-gray-100 text-gray-700">
                  {pagination.total} total
                </Badge>
              </div>
            </div>

            {adjustments.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">No adjustments found</h3>
                <p className="text-sm text-gray-600">Stock adjustments will appear here</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Date/Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Product
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Change
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Reason
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Adjusted By
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {adjustments.map((adjustment) => (
                        <tr key={adjustment.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-900">
                                {formatDate(adjustment.created_at)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-gray-900">{adjustment.product_name}</div>
                            <div className="text-xs text-gray-500">
                              <code className="font-mono bg-gray-100 px-1 py-0.5 rounded">
                                {adjustment.sku}
                              </code>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge
                              variant={adjustment.quantity_change > 0 ? 'success' : 'error'}
                              className="flex items-center gap-1 w-fit"
                            >
                              {adjustment.quantity_change > 0 ? (
                                <TrendingUp className="w-3 h-3" />
                              ) : (
                                <TrendingDown className="w-3 h-3" />
                              )}
                              {adjustment.quantity_change > 0 ? '+' : ''}
                              {adjustment.quantity_change}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{adjustment.reason}</div>
                            {adjustment.notes && (
                              <div className="text-xs text-gray-500 mt-1">{adjustment.notes}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                <User className="w-3 h-3 text-gray-600" />
                              </div>
                              <span className="text-sm text-gray-600">{adjustment.created_by_email}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {pagination.totalPages > 1 && (
                  <div className="p-4 border-t">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.totalPages}
                      onPageChange={(page) => setPagination({ ...pagination, page })}
                    />
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
