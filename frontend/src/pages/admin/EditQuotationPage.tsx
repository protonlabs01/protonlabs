import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Select } from '../../components/ui/select';
import { FileText, Trash2, ArrowLeft, User, Package, Calendar } from 'lucide-react';
import api from '../../services/auth.service';
import { toast } from 'sonner';
import { AdminLayout } from '../../components/AdminLayout';

interface Customer {
  id: number;
  organization_name: string;
  email: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  base_price: number;
  pack_size: string;
  stock_quantity: number;
}

interface QuoteItem {
  product_id: number;
  product_name: string;
  sku: string;
  pack_size: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export function EditQuotationPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [customerId, setCustomerId] = useState<number | ''>('');
  const [validityDays, setValidityDays] = useState(15);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<QuoteItem[]>([]);

  // Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  useEffect(() => {
    loadInitialData();
  }, [id]);

  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered.slice(0, 10));
    } else {
      setFilteredProducts([]);
    }
  }, [searchTerm, products]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [customersRes, productsRes, quoteRes] = await Promise.all([
        api.get('/admin/customers'),
        api.get('/admin/products?limit=1000'),
        api.get(`/admin/quotes/${id}`),
      ]);

      setCustomers(customersRes.data.customers || []);
      setProducts(productsRes.data.products || []);

      // Load existing quote data
      const quote = quoteRes.data.quote;
      const quoteItems = quoteRes.data.items || [];

      setCustomerId(quote.customer_id);
      setValidityDays(quote.validity_days);
      setNotes(quote.notes || '');

      // Convert quote items to the format needed for editing
      const formattedItems = quoteItems.map((item: any) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        sku: '', // We'll need to fetch this if needed
        pack_size: item.pack_size,
        quantity: item.quantity,
        unit_price: Number(item.unit_price),
        line_total: Number(item.unit_price) * item.quantity,
      }));

      setItems(formattedItems);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load quotation data');
      navigate('/admin/quotations');
    } finally {
      setLoading(false);
    }
  };

  const addProduct = (product: Product) => {
    const existingItem = items.find((item) => item.product_id === product.id);

    if (existingItem) {
      toast.error('Product already added');
      return;
    }

    const newItem: QuoteItem = {
      product_id: product.id,
      product_name: product.name,
      sku: product.sku,
      pack_size: product.pack_size,
      quantity: 1,
      unit_price: Number(product.base_price),
      line_total: Number(product.base_price),
    };

    setItems([...items, newItem]);
    setSearchTerm('');
  };

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity < 1) return;

    const updatedItems = [...items];
    updatedItems[index].quantity = quantity;
    updatedItems[index].line_total = quantity * updatedItems[index].unit_price;
    setItems(updatedItems);
  };

  const updatePrice = (index: number, price: number) => {
    if (price < 0) return;

    const updatedItems = [...items];
    updatedItems[index].unit_price = price;
    updatedItems[index].line_total = updatedItems[index].quantity * price;
    setItems(updatedItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);
    return { subtotal };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerId) {
      toast.warning('Please select a customer');
      return;
    }

    if (items.length === 0) {
      toast.warning('Please add at least one product');
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        customer_id: customerId,
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
        validity_days: validityDays,
        notes: notes.trim() || undefined,
      };

      await api.put(`/admin/quotes/${id}`, payload);

      toast.success('Quotation updated successfully!');
      navigate(`/admin/quotations/${id}`);
    } catch (error: any) {
      console.error('Error updating quotation:', error);
      toast.error(error.response?.data?.error?.message || 'Failed to update quotation');
    } finally {
      setSubmitting(false);
    }
  };

  const { subtotal } = calculateTotals();

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading...</p>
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
            <Button
              onClick={() => navigate(`/admin/quotations/${id}`)}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Edit Quotation</h1>
              <p className="text-sm text-gray-600">Update quotation details</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer & Validity */}
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600" />
                Quote Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Customer *
                  </label>
                  <Select
                    value={customerId}
                    onChange={(e) => setCustomerId(Number(e.target.value) || '')}
                    icon={<User className="w-4 h-4" />}
                    required
                  >
                    <option value="">Select a customer</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.organization_name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Validity (Days)
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      value={validityDays}
                      onChange={(e) => setValidityDays(Number(e.target.value))}
                      min="1"
                      className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add Products */}
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-teal-600" />
                Products
              </h2>

              <div className="mb-4 relative">
                <input
                  type="text"
                  placeholder="Search products by name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all"
                />

                {filteredProducts.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border-2 border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                    {filteredProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => addProduct(product)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                      >
                        <div className="font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-600">
                          SKU: {product.sku} | {product.pack_size} | ₹{Number(product.base_price).toFixed(2)} | Stock: {product.stock_quantity}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Items Table */}
              {items.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Pack Size</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Qty</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Unit Price</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Total</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.product_name}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.pack_size}</td>
                          <td className="px-4 py-3 text-right">
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateQuantity(index, Number(e.target.value))}
                              min="1"
                              className="w-20 px-2 py-1 text-sm text-right border-2 border-gray-300 rounded focus:border-teal-500 outline-none"
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <input
                              type="number"
                              value={item.unit_price}
                              onChange={(e) => updatePrice(index, Number(e.target.value))}
                              min="0"
                              step="0.01"
                              className="w-28 px-2 py-1 text-sm text-right border-2 border-gray-300 rounded focus:border-teal-500 outline-none"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm font-bold text-gray-900 text-right">
                            ₹{item.line_total.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              type="button"
                              onClick={() => removeItem(index)}
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="mt-4 flex justify-end">
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">
                        Subtotal: ₹{subtotal.toFixed(2)}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">GST will be calculated on confirmation</p>
                    </div>
                  </div>
                </div>
              )}

              {items.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No products added. Search and add products above.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Notes</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Enter any additional notes or terms..."
                className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all resize-none"
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              onClick={() => navigate(`/admin/quotations/${id}`)}
              variant="outline"
              className="border-2"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || !customerId || items.length === 0}
              className="bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700"
            >
              {submitting ? 'Updating...' : 'Update Quotation'}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
