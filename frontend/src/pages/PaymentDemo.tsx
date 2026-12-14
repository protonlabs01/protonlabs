import { useState } from 'react';
import { RazorpayButton } from '../components/RazorpayButton';
import { toast } from 'sonner';

export function PaymentDemo() {
  const [amount, setAmount] = useState(100); // Default ₹100
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    contact: '',
  });

  const handlePaymentSuccess = (paymentData: {
    payment_id: string;
    order_id: string;
    signature: string;
  }) => {
    console.log('Payment successful:', paymentData);
    toast.success('Payment Successful!', {
      description: (
        <div className="space-y-1 text-sm">
          <div>Payment ID: {paymentData.payment_id}</div>
          <div>Order ID: {paymentData.order_id}</div>
        </div>
      ),
    });
  };

  const handlePaymentError = (error: Error) => {
    console.error('Payment error:', error);
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Razorpay Payment Integration Demo
        </h1>
        <p className="text-gray-600">
          Test the Razorpay payment gateway integration in test mode
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Payment Form */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">Payment Details</h2>

          <div className="space-y-4">
            {/* Amount Input */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                Amount (₹)
              </label>
              <input
                id="amount"
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Minimum amount: ₹1</p>
            </div>

            {/* Customer Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Name (Optional)
              </label>
              <input
                id="name"
                type="text"
                value={userInfo.name}
                onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="John Doe"
              />
            </div>

            {/* Customer Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email (Optional)
              </label>
              <input
                id="email"
                type="email"
                value={userInfo.email}
                onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="john@example.com"
              />
            </div>

            {/* Customer Contact */}
            <div>
              <label htmlFor="contact" className="block text-sm font-medium text-gray-700 mb-1">
                Contact (Optional)
              </label>
              <input
                id="contact"
                type="tel"
                value={userInfo.contact}
                onChange={(e) => setUserInfo({ ...userInfo, contact: e.target.value })}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="+919999999999"
              />
            </div>

            {/* Payment Button */}
            <div className="pt-4">
              <RazorpayButton
                amount={amount}
                currency="INR"
                productName="Test Product"
                description="Payment for test product"
                buttonText={`Pay ₹${amount}`}
                buttonClassName="w-full"
                prefill={{
                  name: userInfo.name || undefined,
                  email: userInfo.email || undefined,
                  contact: userInfo.contact || undefined,
                }}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
                disabled={amount < 1}
              />
            </div>
          </div>
        </div>

        {/* Information Panel */}
        <div className="space-y-6">
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-6">
            <h3 className="mb-3 text-lg font-semibold text-blue-900">Test Mode</h3>
            <p className="mb-4 text-sm text-blue-800">
              This integration is running in test mode. No real transactions will be processed.
            </p>

            <div className="space-y-2 text-sm">
              <h4 className="font-semibold text-blue-900">Test Card Details:</h4>
              <div className="space-y-1 text-blue-800">
                <div>
                  <strong>Card Number:</strong> 4111 1111 1111 1111
                </div>
                <div>
                  <strong>Expiry:</strong> Any future date
                </div>
                <div>
                  <strong>CVV:</strong> Any 3 digits
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="mb-3 text-lg font-semibold text-gray-900">Integration Features</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="mr-2 text-green-600">✓</span>
                <span>Secure order creation on backend</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-green-600">✓</span>
                <span>Payment signature verification</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-green-600">✓</span>
                <span>Customer prefill support</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-green-600">✓</span>
                <span>Customizable theme and branding</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-green-600">✓</span>
                <span>Error handling and validation</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-green-600">✓</span>
                <span>Toast notifications for feedback</span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="mb-3 text-lg font-semibold text-gray-900">How It Works</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
              <li>Backend creates a secure Razorpay order</li>
              <li>Frontend opens Razorpay checkout modal</li>
              <li>Customer completes payment</li>
              <li>Backend verifies payment signature</li>
              <li>Success callback triggered on verification</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
