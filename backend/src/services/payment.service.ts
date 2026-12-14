import Razorpay from 'razorpay';
import * as crypto from 'crypto';

// Lazy-load Razorpay instance
let razorpayInstance: any = null;

function getRazorpayInstance() {
  if (!razorpayInstance) {
    // @ts-ignore - Razorpay uses CommonJS exports
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });
  }
  return razorpayInstance;
}

export interface CreateOrderParams {
  amount: number; // in paise
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/**
 * Create a Razorpay order
 * @param params - Order creation parameters
 * @returns Razorpay order object
 */
export async function createRazorpayOrder(params: CreateOrderParams) {
  const { amount, currency = 'INR', receipt, notes } = params;

  // Validate amount (minimum 100 paise = ₹1)
  if (amount < 100) {
    throw new Error('Amount must be at least 100 paise (₹1)');
  }

  try {
    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
    });

    return order;
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    throw new Error('Failed to create payment order');
  }
}

/**
 * Verify Razorpay payment signature
 * @param params - Payment verification parameters
 * @returns boolean indicating if signature is valid
 */
export function verifyRazorpaySignature(params: VerifyPaymentParams): boolean {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = params;

  // Generate expected signature
  const text = `${razorpay_order_id}|${razorpay_payment_id}`;
  const secret = process.env.RAZORPAY_KEY_SECRET || '';

  const generated_signature = crypto
    .createHmac('sha256', secret)
    .update(text)
    .digest('hex');

  // Compare signatures
  return generated_signature === razorpay_signature;
}

/**
 * Fetch payment details from Razorpay
 * @param paymentId - Razorpay payment ID
 * @returns Payment details
 */
export async function fetchPaymentDetails(paymentId: string) {
  try {
    const razorpay = getRazorpayInstance();
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Failed to fetch payment details:', error);
    throw new Error('Failed to fetch payment details');
  }
}

/**
 * Capture a payment (for authorized payments)
 * @param paymentId - Razorpay payment ID
 * @param amount - Amount to capture in paise
 * @param currency - Currency code
 * @returns Captured payment details
 */
export async function capturePayment(paymentId: string, amount: number, currency = 'INR') {
  try {
    const razorpay = getRazorpayInstance();
    const payment = await razorpay.payments.capture(paymentId, amount, currency);
    return payment;
  } catch (error) {
    console.error('Failed to capture payment:', error);
    throw new Error('Failed to capture payment');
  }
}

/**
 * Refund a payment
 * @param paymentId - Razorpay payment ID
 * @param amount - Amount to refund in paise (optional, full refund if not provided)
 * @returns Refund details
 */
export async function refundPayment(paymentId: string, amount?: number) {
  try {
    const razorpay = getRazorpayInstance();
    const refund = await razorpay.payments.refund(paymentId, {
      amount,
    });
    return refund;
  } catch (error) {
    console.error('Failed to refund payment:', error);
    throw new Error('Failed to refund payment');
  }
}
