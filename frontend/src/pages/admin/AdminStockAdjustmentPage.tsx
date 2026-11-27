import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { inventoryService, StockAdjustment } from '../../services/inventory.service';
import { productService, Product } from '../../services/product.service';
import { Pagination } from '../../components/Pagination';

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
      alert('Please select a product');
      return;
    }

    const quantityChange = parseInt(formData.quantity_change);
    if (isNaN(quantityChange) || quantityChange === 0) {
      alert('Please enter a valid quantity change (cannot be zero)');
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

      alert('Stock adjusted successfully!');

      // Reset form
      setFormData({ quantity_change: '', reason: '', notes: '' });
      setSelectedProduct(null);
      setSearchQuery('');
      setShowAdjustForm(false);

      // Reload adjustments
      loadAdjustments();
    } catch (error: any) {
      console.error('Failed to adjust stock:', error);
      alert(error.response?.data?.message || error.response?.data?.error || 'Failed to adjust stock');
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Stock Adjustments</h1>
            <div className="flex gap-3">
              {!showAdjustForm && (
                <button
                  onClick={() => setShowAdjustForm(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium"
                >
                  + Adjust Stock
                </button>
              )}
              <Link
                to="/admin/dashboard"
                className="text-blue-600 hover:text-blue-700 font-medium px-4 py-2"
              >
                ← Back
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Adjustment Form */}
        {showAdjustForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">New Stock Adjustment</h2>
              <button
                onClick={() => {
                  setShowAdjustForm(false);
                  setSelectedProduct(null);
                  setSearchQuery('');
                  setFormData({ quantity_change: '', reason: '', notes: '' });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (!e.target.value) {
                        setSelectedProduct(null);
                      }
                    }}
                    placeholder="Search product..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />

                  {showSearchDropdown && searchResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleSelectProduct(product)}
                          className="w-full px-4 py-2 text-left hover:bg-gray-50"
                        >
                          <div className="font-medium text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-600">
                            Stock: {product.stock_quantity} | SKU: {product.sku}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedProduct && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="font-medium text-blue-900">{selectedProduct.name}</div>
                    <div className="text-sm text-blue-700">
                      Current Stock: {selectedProduct.stock_quantity} {selectedProduct.unit_of_measure}
                    </div>
                  </div>
                )}
              </div>

              {/* Quantity Change */}
              <div>
                <label htmlFor="quantity_change" className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity Change * (use - for reduction, + for increase)
                </label>
                <input
                  type="number"
                  id="quantity_change"
                  value={formData.quantity_change}
                  onChange={(e) => setFormData({ ...formData, quantity_change: e.target.value })}
                  placeholder="e.g. -5 or +10"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Reason */}
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Reason *
                </label>
                <input
                  type="text"
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="e.g. Damaged stock, Inventory count correction"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !selectedProduct}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Adjusting...' : 'Adjust Stock'}
              </button>
            </form>
          </div>
        )}

        {/* Adjustments History */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-900">
              Adjustment History ({pagination.total})
            </h2>
          </div>

          {loading && !showAdjustForm ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading adjustments...</p>
            </div>
          ) : adjustments.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No stock adjustments found</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date/Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Change
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Adjusted By
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {adjustments.map((adjustment) => (
                      <tr key={adjustment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(adjustment.created_at)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{adjustment.product_name}</div>
                          <div className="text-sm text-gray-500">SKU: {adjustment.sku}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`text-sm font-semibold ${
                              adjustment.quantity_change > 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {adjustment.quantity_change > 0 ? '+' : ''}
                            {adjustment.quantity_change}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{adjustment.reason}</div>
                          {adjustment.notes && (
                            <div className="text-sm text-gray-500 mt-1">{adjustment.notes}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {adjustment.created_by_email}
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
        </div>
      </main>
    </div>
  );
}
