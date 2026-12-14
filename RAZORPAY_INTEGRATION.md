# Razorpay Payment Integration - Test Environment

## Overview

This document describes the Razorpay Standard Web Checkout integration implemented for the Proton Labs e-commerce platform.

## Credentials (Test Mode)

- **Key ID**: `rzp_test_UC1EToPAk3Pn3I`
- **Key Secret**: `2q5vavFhx3s0J8Low3Z6gFM4`
- **Mode**: Test Mode (configured in `.env.test`)

**⚠️ Important**: These are test credentials. No real transactions will be processed.

## Files Created/Modified

### Backend Files

1. **`backend/src/services/payment.service.ts`**
   - Razorpay SDK initialization
   - Order creation function
   - Signature verification function
   - Payment capture and refund functions

2. **`backend/src/controllers/payment.controller.ts`**
   - Create order endpoint handler
   - Verify payment endpoint handler
   - Get Razorpay config endpoint handler
   - Capture and refund payment handlers
   - Zod validation schemas

3. **`backend/src/routes/payment.routes.ts`**
   - Payment API routes:
     - `GET /api/payment/config` - Get Razorpay key_id for frontend
     - `POST /api/payment/create-order` - Create new order
     - `POST /api/payment/verify-payment` - Verify payment signature
     - `POST /api/payment/capture` - Capture authorized payment
     - `POST /api/payment/refund` - Refund a payment

4. **`backend/src/app.ts`** (modified)
   - Added payment routes to Express app

5. **`backend/.env.test`** (modified)
   - Updated with test Razorpay credentials

### Frontend Files

1. **`frontend/src/utils/razorpay.ts`**
   - Razorpay API client functions
   - Script loader for Razorpay checkout
   - TypeScript interfaces and types

2. **`frontend/src/hooks/useRazorpay.ts`**
   - React hook for payment flow
   - Handles order creation, checkout, and verification
   - Loading and error state management

3. **`frontend/src/components/RazorpayButton.tsx`**
   - Reusable payment button component
   - Customizable styling and prefill options
   - Toast notifications for feedback

4. **`frontend/src/pages/PaymentDemo.tsx`**
   - Demo page to test integration
   - Interactive form with amount and customer details
   - Test card information display

5. **`frontend/src/App.tsx`** (modified)
   - Added `/payment-demo` route

## Payment Flow

1. **Frontend**: User clicks "Pay" button
2. **Backend**: Create order endpoint (`POST /api/payment/create-order`)
   - Validates amount (minimum ₹1)
   - Creates Razorpay order
   - Returns order ID
3. **Frontend**: Opens Razorpay checkout modal
   - Loads Razorpay script
   - Opens modal with order details
   - User completes payment
4. **Frontend**: Receives payment response
   - Gets payment_id, order_id, signature
5. **Backend**: Verify payment endpoint (`POST /api/payment/verify-payment`)
   - Verifies HMAC-SHA256 signature
   - Fetches payment details
   - Returns verification status
6. **Frontend**: Shows success/error message

## API Endpoints

### GET `/api/payment/config`
Returns Razorpay configuration for frontend.

**Response:**
```json
{
  "success": true,
  "key_id": "rzp_test_UC1EToPAk3Pn3I",
  "test_mode": true
}
```

### POST `/api/payment/create-order`
Creates a new Razorpay order.

**Request:**
```json
{
  "amount": 10000,
  "currency": "INR",
  "receipt": "receipt_123",
  "notes": {
    "product": "Test Product"
  }
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "id": "order_xxx",
    "amount": 10000,
    "currency": "INR",
    "receipt": "receipt_123"
  }
}
```

### POST `/api/payment/verify-payment`
Verifies payment signature.

**Request:**
```json
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "signature_xxx"
}
```

**Response:**
```json
{
  "success": true,
  "verified": true,
  "payment": {
    "id": "pay_xxx",
    "order_id": "order_xxx",
    "amount": 10000,
    "currency": "INR",
    "status": "captured",
    "method": "card",
    "email": "test@example.com",
    "contact": "+919999999999"
  }
}
```

## Testing the Integration

### 1. Start the Development Servers

```bash
# Terminal 1 - Backend
cd /Users/ankitsaini/Documents/Projects/Proton_Labs/backend
NODE_ENV=test npm run dev

# Terminal 2 - Frontend
cd /Users/ankitsaini/Documents/Projects/Proton_Labs/frontend
npm run dev
```

### 2. Access the Demo Page

Open your browser and navigate to:
```
http://localhost:5173/payment-demo
```

### 3. Test Payment

1. Enter amount (minimum ₹1)
2. Optionally fill customer details
3. Click "Pay ₹{amount}" button
4. In the Razorpay modal, use test card:
   - **Card Number**: `4111 1111 1111 1111`
   - **Expiry**: Any future date (e.g., `12/25`)
   - **CVV**: Any 3 digits (e.g., `123`)
   - **Cardholder Name**: Any name
5. Complete payment
6. Verify success toast notification

## Error Handling

### Backend Errors

- **400 Bad Request**: Invalid request data (validation error)
- **500 Internal Server Error**: Order creation or verification failed
- **401 Unauthorized**: Razorpay authentication failed

### Frontend Errors

- **Script Loading Failed**: Razorpay checkout script couldn't load
- **Payment Cancelled**: User closed the modal
- **Verification Failed**: Signature mismatch
- **Network Error**: API request failed

All errors are displayed via toast notifications.

## Security Features

✅ Payment signature verification (HMAC-SHA256)  
✅ Server-side order creation  
✅ Environment variable protection  
✅ Key secret never exposed to frontend  
✅ Input validation with Zod  
✅ Error handling and logging

## Usage in Other Components

### Using the Hook

```tsx
import { useRazorpay } from '../hooks/useRazorpay';

function MyComponent() {
  const { initiatePayment, loading, error } = useRazorpay();

  const handlePay = async () => {
    await initiatePayment({
      amount: 100, // ₹100
      name: 'My Product',
      description: 'Product description',
      onSuccess: (data) => {
        console.log('Payment successful:', data);
      },
      onError: (error) => {
        console.error('Payment failed:', error);
      },
    });
  };

  return <button onClick={handlePay}>Pay Now</button>;
}
```

### Using the Component

```tsx
import { RazorpayButton } from '../components/RazorpayButton';

function MyComponent() {
  return (
    <RazorpayButton
      amount={100}
      productName="My Product"
      onSuccess={(data) => {
        console.log('Payment successful:', data);
      }}
    />
  );
}
```

## Next Steps

1. **Integrate with Checkout Flow**: 
   - Add Razorpay button to `CheckoutPage.tsx`
   - Update order creation to use Razorpay
   - Store payment details in database

2. **Database Integration**:
   - Add payment_id column to orders table
   - Store Razorpay transaction details
   - Track payment status

3. **Webhook Integration**:
   - Create webhook endpoint for Razorpay
   - Handle payment.captured event
   - Handle payment.failed event
   - Verify webhook signature

4. **Production Setup**:
   - Get production Razorpay credentials
   - Update `.env.production` with real keys
   - Test with real payment methods
   - Set up webhook URLs

## Troubleshooting

### "Script loading failed"
- Check internet connection
- Verify no ad blockers are blocking Razorpay script
- Check browser console for errors

### "Order creation failed"
- Verify backend is running
- Check Razorpay credentials in `.env.test`
- Verify amount is at least 100 paise (₹1)
- Check backend logs

### "Verification failed"
- Check if signature matches
- Verify KEY_SECRET is correct
- Check backend logs for details

## References

- [Razorpay Documentation](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/)
- [Razorpay Test Cards](https://razorpay.com/docs/payments/payments/test-card-details/)
- [Razorpay API Reference](https://razorpay.com/docs/api/)
