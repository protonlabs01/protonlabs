import { Link, useNavigate } from 'react-router-dom';
import { toast } from '../lib/toast';
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, Package } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export function CartPage() {
  const { cart, loading, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading cart...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="w-12 h-12 text-teal-600" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Your Cart is Empty</h1>
            <p className="text-gray-600 mb-8">Start adding products to your cart</p>
            <Button
              onClick={() => navigate('/products')}
              size="lg"
              className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600"
            >
              <Package className="w-5 h-5 mr-2" />
              Browse Products
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const handleQuantityChange = async (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await updateQuantity(itemId, newQuantity);
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to update quantity');
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      await removeItem(itemId);
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link to="/" className="hover:text-teal-600 transition cursor-pointer">Home</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Shopping Cart</span>
          </div>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">Shopping Cart</h1>
            <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">
              {cart.items.length} {cart.items.length === 1 ? 'item' : 'items'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Product Image */}
                    <div className="w-full sm:w-24 h-24 bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 rounded-lg flex-shrink-0">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-10 h-10 text-teal-400 opacity-30" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
                        {item.name}
                      </h3>
                      <p className="text-xs md:text-sm text-gray-600 mb-2">
                        {item.pack_size} • <span className="font-mono">SKU: {item.sku}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm md:text-base font-bold text-gray-900">
                          ₹{item.base_price.toFixed(2)}
                        </span>
                        <span className="text-xs text-gray-500">+ GST ({item.gst_rate}%)</span>
                      </div>
                    </div>

                    {/* Quantity Controls & Remove */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3">
                      {/* Quantity Selector */}
                      <div className="flex items-center border-2 border-gray-300 rounded-lg">
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="p-2 hover:bg-teal-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-4 h-4 text-gray-600" />
                        </button>
                        <span className="px-3 md:px-4 py-2 border-x-2 border-gray-300 font-semibold text-gray-900 min-w-[50px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="p-2 hover:bg-teal-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={item.quantity >= item.stock_quantity}
                        >
                          <Plus className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>

                      {/* Remove Button */}
                      <Button
                        onClick={() => handleRemove(item.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        <span className="hidden sm:inline">Remove</span>
                      </Button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                    <span className="text-sm text-gray-600">Item Total:</span>
                    <span className="text-lg font-bold text-teal-600">
                      ₹{(item.base_price * item.quantity * (1 + item.gst_rate / 100)).toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-xl sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm md:text-base text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium">₹{cart.totals.subtotal.toFixed(2)}</span>
                  </div>

                  {cart.totals.gst.type === 'intra-state' ? (
                    <>
                      <div className="flex justify-between text-sm md:text-base text-gray-600">
                        <span>CGST</span>
                        <span className="font-medium">₹{cart.totals.gst.cgst?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm md:text-base text-gray-600">
                        <span>SGST</span>
                        <span className="font-medium">₹{cart.totals.gst.sgst?.toFixed(2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-sm md:text-base text-gray-600">
                      <span>IGST</span>
                      <span className="font-medium">₹{cart.totals.gst.igst?.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm md:text-base text-gray-600">
                    <span>Shipping</span>
                    <span>
                      {cart.totals.shipping === 0 ? (
                        <Badge variant="success" className="text-xs">FREE</Badge>
                      ) : (
                        <span className="font-medium">₹{cart.totals.shipping.toFixed(2)}</span>
                      )}
                    </span>
                  </div>

                  {cart.totals.shipping > 0 && cart.totals.subtotal < 5000 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <p className="text-xs text-amber-800">
                        Add <span className="font-semibold">₹{(5000 - cart.totals.subtotal).toFixed(2)}</span> more for free shipping
                      </p>
                    </div>
                  )}
                </div>

                <div className="border-t-2 border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-teal-600">
                      ₹{cart.totals.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={() => navigate('/checkout')}
                    size="lg"
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-lg"
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>

                  <Button
                    onClick={() => navigate('/products')}
                    variant="outline"
                    size="lg"
                    className="w-full border-2 border-teal-600 text-teal-700 hover:bg-teal-50"
                  >
                    Continue Shopping
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
