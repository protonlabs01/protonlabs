import { useState, useCallback } from 'react';
import {
  getRazorpayConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  openRazorpayCheckout,
  CreateOrderParams,
} from '../utils/razorpay';

export interface RazorpayPaymentOptions {
  amount: number; // in rupees (will be converted to paise)
  currency?: string;
  name: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  onSuccess: (paymentData: {
    payment_id: string;
    order_id: string;
    signature: string;
    verified: boolean;
  }) => void;
  onError?: (error: Error) => void;
  onDismiss?: () => void;
}

export function useRazorpay() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initiatePayment = useCallback(async (options: RazorpayPaymentOptions) => {
    setLoading(true);
    setError(null);

    try {
      // 1. Get Razorpay configuration
      console.log('Fetching Razorpay config...');
      const config = await getRazorpayConfig();
      console.log('Razorpay config received:', {
        hasKeyId: !!config.key_id,
        keyIdLength: config.key_id?.length,
        keyIdPreview: config.key_id?.substring(0, 10),
        fullConfig: config
      });

      // Validate that we have a key_id
      if (!config.key_id) {
        console.error('Config validation failed - no key_id in config:', config);
        throw new Error('Razorpay is not configured. Please contact support.');
      }

      // 2. Convert amount to paise (minimum 100 paise = ₹1)
      const amountInPaise = Math.round(options.amount * 100);

      if (amountInPaise < 100) {
        throw new Error('Amount must be at least ₹1');
      }

      // 3. Create order
      const orderParams: CreateOrderParams = {
        amount: amountInPaise,
        currency: options.currency || 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: {
          payment_for: options.description || options.name,
        },
      };

      const orderResponse = await createRazorpayOrder(orderParams);

      if (!orderResponse.success) {
        throw new Error('Failed to create order');
      }

      // 4. Open Razorpay checkout
      await openRazorpayCheckout({
        key: config.key_id,
        amount: orderResponse.order.amount,
        currency: orderResponse.order.currency,
        order_id: orderResponse.order.id,
        name: options.name,
        description: options.description,
        prefill: options.prefill,
        theme: options.theme || { color: '#3B82F6' },
        handler: async (response) => {
          try {
            // 5. Verify payment
            const verificationResponse = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verificationResponse.success && verificationResponse.verified) {
              options.onSuccess({
                payment_id: response.razorpay_payment_id,
                order_id: response.razorpay_order_id,
                signature: response.razorpay_signature,
                verified: true,
              });
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (verifyError) {
            const errorMessage =
              verifyError instanceof Error ? verifyError.message : 'Payment verification failed';
            setError(errorMessage);
            if (options.onError) {
              options.onError(new Error(errorMessage));
            }
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            if (options.onDismiss) {
              options.onDismiss();
            }
          },
        },
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initialization failed';
      setError(errorMessage);
      setLoading(false);

      if (options.onError) {
        options.onError(new Error(errorMessage));
      }
    }
  }, []);

  return {
    initiatePayment,
    loading,
    error,
  };
}
