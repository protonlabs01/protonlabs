import { useState, useEffect } from 'react';
import { toast } from '../../lib/toast';
import { useNavigate } from 'react-router-dom';
import {
  PackagePlus,
  Search,
  Package,
  Calendar,
  Building2,
  Hash,
  FileText,
  CheckCircle,
  TrendingUp,
  X,
} from 'lucide-react';
import { inventoryService } from '../../services/inventory.service';
import { productService, Product } from '../../services/product.service';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export function AdminInventoryReceivePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const [formData, setFormData] = useState({
    batch_number: '',
    expiry_date: '',
    supplier_name: '',
    quantity_received: '',
    received_date: new Date().toISOString().split('T')[0], // Today's date
    notes: '',
  });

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

    if (!formData.quantity_received || parseInt(formData.quantity_received) <= 0) {
      toast.warning('Please enter a valid quantity');
      return;
    }

    setLoading(true);

    try {
      await inventoryService.receiveInventory({
        product_id: selectedProduct.id,
        batch_number: formData.batch_number,
        expiry_date: formData.expiry_date || undefined,
        supplier_name: formData.supplier_name,
        quantity_received: parseInt(formData.quantity_received),
        received_date: formData.received_date,
        notes: formData.notes || undefined,
      });

      toast.error('Inventory received successfully!');
      navigate('/admin/inventory/receipts');
    } catch (error: any) {
      console.error('Failed to receive inventory:', error);
      toast.error(error.response?.data?.error || 'Failed to receive inventory');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center">
              <PackagePlus className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Receive Inventory</h1>
              <p className="text-sm text-gray-600">Record new inventory received from supplier</p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <Card className="shadow-lg border-2 border-green-200">
          <CardContent className="p-6">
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
                    placeholder="Search by product name, SKU, or HSN..."
                    className="border-2 focus:border-green-500"
                    required
                  />

                  {/* Search Dropdown */}
                  {showSearchDropdown && searchResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto">
                      {searchResults.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleSelectProduct(product)}
                          className="w-full px-4 py-3 text-left hover:bg-green-50 border-b last:border-b-0 transition"
                        >
                          <div className="font-semibold text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            <span className="font-mono bg-gray-100 px-2 py-0.5 rounded mr-2">
                              {product.sku}
                            </span>
                            <span className="text-gray-500">
                              HSN: {product.hsn_code} | Stock: {product.stock_quantity}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedProduct && (
                  <Card className="mt-3 border-2 border-green-200 bg-gradient-to-br from-green-50 to-teal-50">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Package className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-green-900">{selectedProduct.name}</div>
                          <div className="text-sm text-green-700 mt-1">
                            Current Stock: <span className="font-bold">{selectedProduct.stock_quantity}</span> {selectedProduct.unit_of_measure}
                          </div>
                        </div>
                        <Badge variant="success">Selected</Badge>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Two Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Batch Number */}
                <div>
                  <label htmlFor="batch_number" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-gray-500" />
                      Batch Number <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <Input
                    type="text"
                    id="batch_number"
                    value={formData.batch_number}
                    onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                    className="border-2 focus:border-green-500"
                    placeholder="e.g., BATCH-2024-001"
                    required
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <label htmlFor="expiry_date" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      Expiry Date (Optional)
                    </div>
                  </label>
                  <Input
                    type="date"
                    id="expiry_date"
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                    className="border-2 focus:border-green-500"
                  />
                </div>

                {/* Supplier Name */}
                <div>
                  <label htmlFor="supplier_name" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-gray-500" />
                      Supplier Name <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <Input
                    type="text"
                    id="supplier_name"
                    value={formData.supplier_name}
                    onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
                    className="border-2 focus:border-green-500"
                    placeholder="e.g., Himedia Laboratories"
                    required
                  />
                </div>

                {/* Quantity Received */}
                <div>
                  <label htmlFor="quantity_received" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-gray-500" />
                      Quantity Received <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <Input
                    type="number"
                    id="quantity_received"
                    value={formData.quantity_received}
                    onChange={(e) => setFormData({ ...formData, quantity_received: e.target.value })}
                    min="1"
                    className="border-2 focus:border-green-500"
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                {/* Received Date */}
                <div>
                  <label htmlFor="received_date" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      Received Date <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <Input
                    type="date"
                    id="received_date"
                    value={formData.received_date}
                    onChange={(e) => setFormData({ ...formData, received_date: e.target.value })}
                    max={new Date().toISOString().split('T')[0]}
                    className="border-2 focus:border-green-500"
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
                  rows={3}
                  placeholder="Additional notes about this receipt..."
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:ring-green-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={loading || !selectedProduct}
                  className="flex-1 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 h-12"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Receive Inventory
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => navigate('/admin/inventory/receipts')}
                  variant="outline"
                  className="sm:w-auto border-2 h-12"
                >
                  <X className="w-5 h-5 mr-2" />
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Instructions Card */}
        <Card className="mt-6 shadow-lg border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-indigo-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Instructions</h3>
            </div>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>Search and select the product you are receiving</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>Enter batch number for tracking and quality control</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>Provide expiry date if applicable (important for chemicals)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>Stock quantity will be automatically updated upon submission</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
