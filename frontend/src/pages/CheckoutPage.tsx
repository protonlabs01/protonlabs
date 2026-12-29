import { useState, useEffect } from 'react';
import { toast } from '../lib/toast';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  MapPin,
  CreditCard,
  Building2,
  Upload,
  CheckCircle2,
  Package
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { orderService, ShippingAddress } from '../services/order.service';
import { accountService, CreditInfo } from '../services/account.service';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';

export function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'credit' | 'bank_transfer'>('razorpay');
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    contact_name: '',
    phone: '',
    address_line_1: '',
    address_line_2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  });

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

  if (!cart || cart.items.length === 0) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="w-12 h-12 text-teal-600" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Cart is Empty</h1>
            <p className="text-gray-600 mb-8">Add items to your cart before checkout</p>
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingAddress({ ...shippingAddress, [name]: value });
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let bankTransferProofUrl = null;

      // For bank transfer, upload payment proof first
      if (paymentMethod === 'bank_transfer') {
        if (!paymentProofFile) {
          toast.warning('Please upload payment proof');
          setLoading(false);
          return;
        }

        setUploadingProof(true);
        try {
          // Convert file to base64
          const base64 = await fileToBase64(paymentProofFile);

          // Upload to backend
          const response = await fetch('http://localhost:3000/api/upload/payment-proof', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
              file: base64,
              filename: paymentProofFile.name,
              mimeType: paymentProofFile.type,
            }),
          });

          if (!response.ok) {
            throw new Error('Upload failed');
          }

          const uploadData = await response.json();
          bankTransferProofUrl = `http://localhost:3000${uploadData.url}`;
        } catch (error) {
          console.error('Upload error:', error);
          toast.error('Failed to upload payment proof. Please try again.');
          setLoading(false);
          setUploadingProof(false);
          return;
        }
        setUploadingProof(false);
      }

      // Create order on backend
      const orderData = await orderService.createOrder(
        shippingAddress,
        paymentMethod,
        bankTransferProofUrl
      );

      // For credit orders, navigate directly to confirmation
      if (paymentMethod === 'credit') {
        // Refresh cart to clear it
        await refreshCart();
        navigate(`/order-confirmation/${orderData.order_number}`);
        return;
      }

      // For bank transfer, navigate directly to confirmation
      if (paymentMethod === 'bank_transfer') {
        // Refresh cart to clear it
        await refreshCart();
        navigate(`/order-confirmation/${orderData.order_number}`);
        return;
      }

      // For Razorpay, open payment modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: (orderData.amount || 0) * 100, // Amount in paise
        currency: orderData.currency || 'INR',
        name: 'ProtonLabs',
        description: 'Chemical Products Order',
        order_id: orderData.razorpay_order_id || '',
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            await orderService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderData.order_id,
            });

            // Refresh cart to clear it
            await refreshCart();

            // Navigate to success page
            navigate(`/order-confirmation/${orderData.order_number}`);
          } catch (error) {
            toast.error('Payment verification failed. Please contact support.');
            navigate('/orders');
          }
        },
        prefill: {
          name: shippingAddress.contact_name,
          contact: shippingAddress.phone,
        },
        theme: {
          color: '#2563eb',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.error('Payment cancelled');
          },
        },
      };

      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not loaded');
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast.error(error.response?.data?.error?.message || 'Failed to create order');
      setLoading(false);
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
            <Link to="/cart" className="hover:text-teal-600 transition cursor-pointer">Cart</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Checkout</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-teal-600" />
            Secure Checkout
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Shipping Address Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-teal-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">Shipping Address</h2>
                </div>

                <form onSubmit={handlePayment} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Contact Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="text"
                      name="contact_name"
                      value={shippingAddress.contact_name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter full name"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="tel"
                      name="phone"
                      value={shippingAddress.phone}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter phone number"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Address Line 1 <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="text"
                      name="address_line_1"
                      value={shippingAddress.address_line_1}
                      onChange={handleInputChange}
                      required
                      placeholder="Street address, building, floor"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Address Line 2
                    </label>
                    <Input
                      type="text"
                      name="address_line_2"
                      value={shippingAddress.address_line_2}
                      onChange={handleInputChange}
                      placeholder="Apartment, suite, unit (optional)"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        City <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        name="city"
                        value={shippingAddress.city}
                        onChange={handleInputChange}
                        required
                        placeholder="City"
                        className="border-2 focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        State <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        name="state"
                        value={shippingAddress.state}
                        onChange={handleInputChange}
                        required
                        placeholder="State"
                        className="border-2 focus:border-teal-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Postal Code <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="text"
                        name="postal_code"
                        value={shippingAddress.postal_code}
                        onChange={handleInputChange}
                        required
                        placeholder="PIN Code"
                        className="border-2 focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Country</label>
                      <Input
                        type="text"
                        name="country"
                        value={shippingAddress.country}
                        readOnly
                        className="bg-gray-100 cursor-not-allowed"
                      />
                    </div>
                  </div>

                </form>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-teal-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">Payment Method</h2>
                </div>

                <div className="space-y-3 mb-6">
                  <Card
                    className={`cursor-pointer transition-all ${
                      paymentMethod === 'razorpay'
                        ? 'border-2 border-teal-500 bg-teal-50/50 shadow-md'
                        : 'border-2 border-gray-200 hover:border-teal-300 hover:shadow-sm'
                    }`}
                    onClick={() => setPaymentMethod('razorpay')}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="payment_method"
                          value="razorpay"
                          checked={paymentMethod === 'razorpay'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'razorpay')}
                          className="mt-1 w-4 h-4 text-teal-600 focus:ring-teal-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <CreditCard className="w-5 h-5 text-indigo-600" />
                            <span className="font-semibold text-gray-900">Pay Now (Razorpay)</span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Secure payment via UPI, Cards, Net Banking
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {creditInfo && creditInfo.has_credit && (
                    <Card
                      className={`cursor-pointer transition-all ${
                        paymentMethod === 'credit'
                          ? 'border-2 border-teal-500 bg-teal-50/50 shadow-md'
                          : 'border-2 border-gray-200 hover:border-teal-300 hover:shadow-sm'
                      }`}
                      onClick={() => setPaymentMethod('credit')}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="payment_method"
                            value="credit"
                            checked={paymentMethod === 'credit'}
                            onChange={(e) => setPaymentMethod(e.target.value as 'credit')}
                            className="mt-1 w-4 h-4 text-teal-600 focus:ring-teal-500"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Building2 className="w-5 h-5 text-teal-600" />
                              <span className="font-semibold text-gray-900">Pay with Credit Account</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              Available: ₹{creditInfo.available_credit.toFixed(2)} | Order Total: ₹{cart.totals.total.toFixed(2)}
                            </p>
                            {cart.totals.total > creditInfo.available_credit && (
                              <Badge variant="error" className="text-xs">
                                Insufficient credit for this order
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card
                    className={`cursor-pointer transition-all ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-2 border-teal-500 bg-teal-50/50 shadow-md'
                        : 'border-2 border-gray-200 hover:border-teal-300 hover:shadow-sm'
                    }`}
                    onClick={() => setPaymentMethod('bank_transfer')}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="payment_method"
                          value="bank_transfer"
                          checked={paymentMethod === 'bank_transfer'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'bank_transfer')}
                          className="mt-1 w-4 h-4 text-teal-600 focus:ring-teal-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Building2 className="w-5 h-5 text-indigo-600" />
                            <span className="font-semibold text-gray-900">Bank Transfer / NEFT / RTGS</span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Transfer to our bank account and upload proof
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Bank Details for Bank Transfer */}
                {paymentMethod === 'bank_transfer' && (
                  <Card className="bg-gradient-to-br from-teal-50 to-indigo-50 border-2 border-teal-200 mb-6">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-teal-600" />
                        Bank Account Details
                      </h4>
                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Account Name:</span>
                          <span className="font-medium text-gray-900">ProtonLabs Private Limited</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Account Number:</span>
                          <span className="font-mono font-medium text-gray-900">1234567890123456</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">IFSC Code:</span>
                          <span className="font-mono font-medium text-gray-900">HDFC0001234</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Bank:</span>
                          <span className="font-medium text-gray-900">HDFC Bank, MG Road</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-teal-200">
                          <span className="text-gray-600 font-semibold">Amount to Transfer:</span>
                          <span className="font-bold text-teal-600">₹{cart.totals.total.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Upload Payment Proof <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg,application/pdf"
                            onChange={(e) => setPaymentProofFile(e.target.files?.[0] || null)}
                            className="block w-full text-sm text-gray-600 cursor-pointer
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-lg file:border-0
                              file:text-sm file:font-semibold
                              file:bg-teal-600 file:text-white
                              file:cursor-pointer
                              hover:file:bg-teal-700
                              file:transition-colors"
                            required={paymentMethod === 'bank_transfer'}
                          />
                        </div>
                        {paymentProofFile && (
                          <div className="mt-2 flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{paymentProofFile.name} selected</span>
                          </div>
                        )}
                        <p className="mt-2 text-xs text-gray-600 flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          JPG, PNG, PDF (Max 5MB)
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Button
                  type="button"
                  onClick={handlePayment}
                  disabled={
                    loading ||
                    uploadingProof ||
                    (paymentMethod === 'credit' &&
                      creditInfo &&
                      cart.totals.total > creditInfo.available_credit) ||
                    (paymentMethod === 'bank_transfer' && !paymentProofFile)
                  }
                  size="lg"
                  className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 shadow-lg text-base md:text-lg py-6"
                >
                  {uploadingProof
                    ? 'Uploading Payment Proof...'
                    : loading
                    ? 'Processing...'
                    : paymentMethod === 'credit'
                    ? 'Place Order on Credit'
                    : paymentMethod === 'bank_transfer'
                    ? 'Submit Order with Payment Proof'
                    : 'Proceed to Payment'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-xl sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

                {/* Items List */}
                <div className="mb-6 space-y-3 max-h-64 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-3 pb-3 border-b border-gray-200 last:border-0">
                      <div className="w-16 h-16 bg-gradient-to-br from-teal-50 via-indigo-50 to-teal-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                        <Package className="w-8 h-8 text-teal-400 opacity-30" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">{item.name}</h3>
                        <p className="text-xs text-gray-600">Qty: {item.quantity} × ₹{item.base_price.toFixed(2)}</p>
                        <p className="text-sm font-medium text-teal-600 mt-1">
                          ₹{(item.quantity * item.base_price * (1 + item.gst_rate / 100)).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm md:text-base text-gray-600">
                    <span>Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})</span>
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

                {/* Total */}
                <div className="border-t-2 border-gray-200 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-teal-600">
                      ₹{cart.totals.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Helper function to convert file to base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}
