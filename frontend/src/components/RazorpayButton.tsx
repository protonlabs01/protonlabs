import { useState } from 'react';
import { useRazorpay } from '../hooks/useRazorpay';
import { toast } from 'sonner';

export interface RazorpayButtonProps {
  amount: number; // in rupees
  currency?: string;
  productName: string;
  description?: string;
  buttonText?: string;
  buttonClassName?: string;
  disabled?: boolean;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  onSuccess?: (paymentData: {
    payment_id: string;
    order_id: string;
    signature: string;
  }) => void;
  onError?: (error: Error) => void;
  onDismiss?: () => void;
}

export function RazorpayButton({
  amount,
  currency = 'INR',
  productName,
  description,
  buttonText = 'Pay Now',
  buttonClassName = '',
  disabled = false,
  prefill,
  onSuccess,
  onError,
  onDismiss,
}: RazorpayButtonProps) {
  console.log('RazorpayButton rendered - version with logging');
  const { initiatePayment, loading } = useRazorpay();
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    console.log('Payment button clicked!');
    setProcessing(true);

    await initiatePayment({
      amount,
      currency,
      name: productName,
      description: description || `Payment for ${productName}`,
      prefill,
      theme: {
        color: '#3B82F6',
      },
      onSuccess: (paymentData) => {
        setProcessing(false);
        toast.success('Payment successful!', {
          description: `Payment ID: ${paymentData.payment_id}`,
        });
        if (onSuccess) {
          onSuccess(paymentData);
        }
      },
      onError: (error) => {
        setProcessing(false);
        toast.error('Payment failed', {
          description: error.message,
        });
        if (onError) {
          onError(error);
        }
      },
      onDismiss: () => {
        setProcessing(false);
        toast.info('Payment cancelled');
        if (onDismiss) {
          onDismiss();
        }
      },
    });
  };

  const isDisabled = disabled || loading || processing;

  return (
    <button
      onClick={handlePayment}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center rounded-md px-6 py-3
        font-medium text-white transition-colors
        bg-blue-600 hover:bg-blue-700
        disabled:opacity-50 disabled:cursor-not-allowed
        ${buttonClassName}
      `}
    >
      {loading || processing ? (
        <>
          <svg
            className="mr-2 h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Processing...
        </>
      ) : (
        buttonText
      )}
    </button>
  );
}
