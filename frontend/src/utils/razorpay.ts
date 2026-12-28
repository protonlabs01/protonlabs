import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

console.log('Razorpay utils loaded - API_URL:', API_URL);

export interface RazorpayConfig {
  key_id: string;
  test_mode: boolean;
}

export interface CreateOrderParams {
  amount: number; // in paise
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface CreateOrderResponse {
  success: boolean;
  order: {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
  };
}

export interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  verified: boolean;
  payment: {
    id: string;
    order_id: string;
    amount: number;
    currency: string;
    status: string;
    method: string;
    email: string;
    contact: string;
  };
}

/**
 * Fetch Razorpay configuration from backend
 */
export async function getRazorpayConfig(): Promise<RazorpayConfig> {
  try {
    console.log('Fetching config from:', `${API_URL}/payment/config`);
    const response = await axios.get<{ success: boolean } & RazorpayConfig>(
      `${API_URL}/payment/config`
    );
    console.log('Raw API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch Razorpay config:', error);
    throw error;
  }
}

/**
 * Create a Razorpay order
 */
export async function createRazorpayOrder(
  params: CreateOrderParams
): Promise<CreateOrderResponse> {
  const response = await axios.post<CreateOrderResponse>(
    `${API_URL}/payment/create-order`,
    params
  );
  return response.data;
}

/**
 * Verify Razorpay payment
 */
export async function verifyRazorpayPayment(
  params: VerifyPaymentParams
): Promise<VerifyPaymentResponse> {
  const response = await axios.post<VerifyPaymentResponse>(
    `${API_URL}/payment/verify-payment`,
    params
  );
  return response.data;
}

/**
 * Load Razorpay checkout script
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    // Check if script is already loaded
    if (document.querySelector('script[src*="checkout.razorpay.com"]')) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

type RazorpayConstructor = new (options: RazorpayOptions) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

/**
 * Open Razorpay checkout modal
 */
export async function openRazorpayCheckout(options: RazorpayOptions): Promise<void> {
  const scriptLoaded = await loadRazorpayScript();

  if (!scriptLoaded || !window.Razorpay) {
    throw new Error('Failed to load Razorpay checkout script');
  }

  // Validate that key is present
  if (!options.key || options.key.trim() === '') {
    throw new Error('Razorpay key is required but was not provided');
  }

  console.log('Initializing Razorpay with key:', options.key.substring(0, 10) + '...');

  const razorpay = new window.Razorpay(options);
  razorpay.open();
}
