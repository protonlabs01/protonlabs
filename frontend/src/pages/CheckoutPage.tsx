import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { orderService, ShippingAddress } from '../services/order.service';
import { accountService, CreditInfo } from '../services/account.service';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function CheckoutPage() {
  const { cart } = useCart();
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
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Cart is Empty</h1>
            <p className="text-gray-600 mb-8">Add items to your cart before checkout</p>
            <button
              onClick={() => navigate('/products')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Browse Products
            </button>
          </div>
        </div>
      </div>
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
          alert('Please upload payment proof');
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
          alert('Failed to upload payment proof. Please try again.');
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
        navigate(`/order-confirmation/${orderData.order_number}`);
        return;
      }

      // For bank transfer, navigate directly to confirmation
      if (paymentMethod === 'bank_transfer') {
        navigate(`/order-confirmation/${orderData.order_number}`);
        return;
      }

      // For Razorpay, open payment modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: (orderData.amount || 0) * 100, // Amount in paise
        currency: orderData.currency,
        name: 'ProtonLabs',
        description: 'Chemical Products Order',
        order_id: orderData.razorpay_order_id,
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            await orderService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderData.order_id,
            });

            // Navigate to success page
            navigate(`/order-confirmation/${orderData.order_number}`);
          } catch (error) {
            alert('Payment verification failed. Please contact support.');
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
            alert('Payment cancelled');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error: any) {
      alert(error.response?.data?.error?.message || 'Failed to create order');
      setLoading(false);
    }
  };

  const inputClass =
    'mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping Address Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Shipping Address</h2>

              <form onSubmit={handlePayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    name="contact_name"
                    value={shippingAddress.contact_name}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={shippingAddress.phone}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    name="address_line_1"
                    value={shippingAddress.address_line_1}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Address Line 2
                  </label>
                  <input
                    type="text"
                    name="address_line_2"
                    value={shippingAddress.address_line_2}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">City *</label>
                    <input
                      type="text"
                      name="city"
                      value={shippingAddress.city}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">State *</label>
                    <input
                      type="text"
                      name="state"
                      value={shippingAddress.state}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      name="postal_code"
                      value={shippingAddress.postal_code}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Country</label>
                    <input
                      type="text"
                      name="country"
                      value={shippingAddress.country}
                      readOnly
                      className={`${inputClass} bg-gray-100`}
                    />
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="pt-6 border-t">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Method</h3>
                  <div className="space-y-3">
                    <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="payment_method"
                        value="razorpay"
                        checked={paymentMethod === 'razorpay'}
                        onChange={(e) => setPaymentMethod(e.target.value as 'razorpay')}
                        className="mt-1 mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Pay Now (Razorpay)</div>
                        <div className="text-sm text-gray-600">
                          Pay using UPI, Cards, Net Banking
                        </div>
                      </div>
                    </label>

                    {creditInfo && creditInfo.has_credit && (
                      <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="payment_method"
                          value="credit"
                          checked={paymentMethod === 'credit'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'credit')}
                          className="mt-1 mr-3"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">Pay with Credit Account</div>
                          <div className="text-sm text-gray-600">
                            Available: ₹{creditInfo.available_credit.toFixed(2)} | Total: ₹
                            {cart.totals.total.toFixed(2)}
                          </div>
                          {cart.totals.total > creditInfo.available_credit && (
                            <div className="text-sm text-red-600 mt-1">
                              Insufficient credit for this order
                            </div>
                          )}
                        </div>
                      </label>
                    )}

                    <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        name="payment_method"
                        value="bank_transfer"
                        checked={paymentMethod === 'bank_transfer'}
                        onChange={(e) => setPaymentMethod(e.target.value as 'bank_transfer')}
                        className="mt-1 mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">Bank Transfer / NEFT / RTGS</div>
                        <div className="text-sm text-gray-600">
                          Transfer to our bank account and upload payment proof
                        </div>
                      </div>
                    </label>

                    {/* Bank Details and Upload for Bank Transfer */}
                    {paymentMethod === 'bank_transfer' && (
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-3">Bank Account Details</h4>
                        <div className="space-y-2 text-sm mb-4">
                          <div>
                            <span className="font-medium">Account Name:</span> ProtonLabs Private Limited
                          </div>
                          <div>
                            <span className="font-medium">Account Number:</span> 1234567890123456
                          </div>
                          <div>
                            <span className="font-medium">IFSC Code:</span> HDFC0001234
                          </div>
                          <div>
                            <span className="font-medium">Bank:</span> HDFC Bank, MG Road Branch
                          </div>
                          <div>
                            <span className="font-medium">Amount to Transfer:</span> ₹{cart.totals.total.toFixed(2)}
                          </div>
                        </div>

                        <div className="mt-4">
                          <label className="block text-sm font-medium text-gray-900 mb-2">
                            Upload Payment Proof (Screenshot/Receipt) *
                          </label>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg,application/pdf"
                            onChange={(e) => setPaymentProofFile(e.target.files?.[0] || null)}
                            className="block w-full text-sm text-gray-500
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-lg file:border-0
                              file:text-sm file:font-medium
                              file:bg-blue-50 file:text-blue-700
                              hover:file:bg-blue-100"
                            required={paymentMethod === 'bank_transfer'}
                          />
                          {paymentProofFile && (
                            <p className="mt-2 text-sm text-green-600">
                              ✓ {paymentProofFile.name} selected
                            </p>
                          )}
                          <p className="mt-1 text-xs text-gray-500">
                            Accepted formats: JPG, PNG, PDF (Max 5MB)
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={
                      loading ||
                      uploadingProof ||
                      (paymentMethod === 'credit' &&
                        creditInfo &&
                        cart.totals.total > creditInfo.available_credit) ||
                      (paymentMethod === 'bank_transfer' && !paymentProofFile)
                    }
                    className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50"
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
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({cart.itemCount} items)</span>
                  <span>₹{cart.totals.subtotal.toFixed(2)}</span>
                </div>

                {cart.totals.gst.type === 'intra-state' ? (
                  <>
                    <div className="flex justify-between text-gray-600">
                      <span>CGST</span>
                      <span>₹{cart.totals.gst.cgst?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>SGST</span>
                      <span>₹{cart.totals.gst.sgst?.toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-gray-600">
                    <span>IGST</span>
                    <span>₹{cart.totals.gst.igst?.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>
                    {cart.totals.shipping === 0 ? (
                      <span className="text-green-600 font-medium">FREE</span>
                    ) : (
                      `₹${cart.totals.shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{cart.totals.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm text-gray-600">
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <span>
                      ₹{(item.quantity * item.base_price * (1 + item.gst_rate / 100)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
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
