import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Package, Minus, Plus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { productService, Product } from '../services/product.service';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await productService.getProduct(parseInt(id));
      setProduct(data);
    } catch (error) {
      console.error('Failed to load product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading product...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-12 h-12 text-gray-400" />
            </div>
            <p className="text-xl font-semibold text-gray-900 mb-2">Product not found</p>
            <p className="text-gray-600 mb-4">The product you're looking for doesn't exist</p>
            <Button asChild className="bg-gradient-to-r from-teal-600 to-teal-500">
              <Link to="/products">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Products
              </Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'customer') {
      toast.error('Only customers can add items to cart');
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-semibold">Added to cart!</p>
            <p className="text-sm text-gray-600">{quantity}x {product.name}</p>
          </div>
        </div>
      );
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-teal-600 transition cursor-pointer">Products</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">{product.name}</span>
          </div>
          <Button variant="ghost" asChild size="sm" className="hover:bg-teal-50">
            <Link to="/products">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Link>
          </Button>
        </div>
        <Card className="shadow-xl border-gray-200">
          <CardContent className="p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
              {/* Product Image Placeholder */}
              <div className="bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 rounded-xl flex items-center justify-center h-80 md:h-96">
                <div className="text-center">
                  <div className="w-32 h-32 mx-auto mb-4 opacity-20">
                    <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-teal-400">
                      <path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5zm10 15H4V9h16v11z" fill="currentColor"/>
                    </svg>
                  </div>
                  <p className="text-gray-400">No image available</p>
                </div>
              </div>

              {/* Product Details */}
              <div>
                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">
                    {product.category_name}
                  </Badge>
                  {product.low_stock && (
                    <Badge variant="warning">Low Stock</Badge>
                  )}
                  {!product.in_stock && (
                    <Badge variant="error">Out of Stock</Badge>
                  )}
                </div>

                {/* Product Name */}
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 md:mb-4">
                  {product.name}
                </h1>

                {/* Manufacturer */}
                <p className="text-sm text-gray-500 mb-4 uppercase tracking-wide font-medium">
                  {product.manufacturer}
                </p>

                {/* Description */}
                {product.description && (
                  <div className="mb-6">
                    <p className="text-gray-600 leading-relaxed">{product.description}</p>
                  </div>
                )}

              {/* Pricing */}
              <div className="bg-gradient-to-br from-teal-50 to-indigo-50 rounded-xl p-4 md:p-6 mb-6 border border-teal-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs md:text-sm text-gray-600 mb-1">Base Price</p>
                    <p className="text-xl md:text-2xl font-bold text-gray-900">
                      ₹{Number(product.base_price).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">+ GST</p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-600 mb-1">
                      Total Price (incl. {product.gst_rate}% GST)
                    </p>
                    <p className="text-xl md:text-2xl font-bold text-teal-600">
                      ₹{product.price_with_gst.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Product Info */}
              <div className="space-y-2 mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Product Information</h3>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Pack Size</span>
                  <span className="text-sm font-medium text-gray-900">{product.pack_size}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-sm text-gray-600">Unit</span>
                  <span className="text-sm font-medium text-gray-900">{product.unit_of_measure}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-sm text-gray-600">HSN Code</span>
                  <span className="text-sm font-mono font-medium text-gray-900">{product.hsn_code}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-sm text-gray-600">SKU</span>
                  <span className="text-sm font-mono font-medium text-gray-900">{product.sku}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-gray-600">Stock Status</span>
                  <Badge variant={product.in_stock ? "success" : "error"} className="text-xs">
                    {product.in_stock ? 'In Stock' : 'Out of Stock'}
                  </Badge>
                </div>
              </div>

              {/* Add to Cart */}
              {product.in_stock ? (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <label className="text-sm font-semibold text-gray-700">Quantity:</label>
                    <div className="flex items-center border-2 border-gray-300 rounded-lg">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3 md:px-4 py-2 hover:bg-teal-50 transition cursor-pointer"
                      >
                        <Minus className="w-4 h-4 text-gray-600" />
                      </button>
                      <span className="px-4 md:px-6 py-2 border-x-2 border-gray-300 font-semibold text-gray-900 min-w-[60px] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() =>
                          setQuantity(Math.min(product.stock_quantity, quantity + 1))
                        }
                        className="px-3 md:px-4 py-2 hover:bg-teal-50 transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                    <span className="text-xs text-gray-500">
                      {product.stock_quantity} units available
                    </span>
                  </div>

                  <Button
                    onClick={handleAddToCart}
                    disabled={adding}
                    size="lg"
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-lg text-base md:text-lg py-6"
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    {adding ? 'Adding to Cart...' : 'Add to Cart'}
                  </Button>
                </div>
              ) : (
                <Button
                  disabled
                  size="lg"
                  className="w-full bg-gray-400 cursor-not-allowed text-base md:text-lg py-6"
                >
                  Out of Stock
                </Button>
              )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
