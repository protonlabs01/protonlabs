import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  fetchPaymentDetails,
  capturePayment,
  refundPayment,
} from '../services/payment.service.js';

// Validation schemas
const createOrderSchema = z.object({
  amount: z.number().min(100, 'Amount must be at least 100 paise (₹1)'),
  currency: z.string().default('INR').optional(),
  receipt: z.string().optional(),
  notes: z.record(z.string()).optional(),
});

const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().min(1, 'Signature is required'),
});

const capturePaymentSchema = z.object({
  payment_id: z.string().min(1, 'Payment ID is required'),
  amount: z.number().min(100, 'Amount must be at least 100 paise'),
  currency: z.string().default('INR').optional(),
});

const refundPaymentSchema = z.object({
  payment_id: z.string().min(1, 'Payment ID is required'),
  amount: z.number().optional(),
});

/**
 * Create a new Razorpay order
 */
export async function createOrder(req: Request, res: Response) {
  try {
    const validatedData = createOrderSchema.parse(req.body);

    const order = await createRazorpayOrder({
      amount: validatedData.amount,
      currency: validatedData.currency,
      receipt: validatedData.receipt,
      notes: validatedData.notes,
    });

    res.status(200).json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
        },
      });
    }

    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'ORDER_CREATION_FAILED',
        message: error instanceof Error ? error.message : 'Failed to create order',
      },
    });
  }
}

/**
 * Verify Razorpay payment signature
 */
export async function verifyPayment(req: Request, res: Response) {
  try {
    const validatedData = verifyPaymentSchema.parse(req.body);

    const isValid = verifyRazorpaySignature({
      razorpay_order_id: validatedData.razorpay_order_id,
      razorpay_payment_id: validatedData.razorpay_payment_id,
      razorpay_signature: validatedData.razorpay_signature,
    });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'SIGNATURE_VERIFICATION_FAILED',
          message: 'Payment signature verification failed',
        },
      });
    }

    // Fetch payment details to get additional information
    const paymentDetails = await fetchPaymentDetails(validatedData.razorpay_payment_id);

    res.status(200).json({
      success: true,
      verified: true,
      payment: {
        id: paymentDetails.id,
        order_id: paymentDetails.order_id,
        amount: paymentDetails.amount,
        currency: paymentDetails.currency,
        status: paymentDetails.status,
        method: paymentDetails.method,
        email: paymentDetails.email,
        contact: paymentDetails.contact,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
        },
      });
    }

    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'VERIFICATION_FAILED',
        message: error instanceof Error ? error.message : 'Failed to verify payment',
      },
    });
  }
}

/**
 * Get Razorpay configuration (key_id only for frontend)
 */
export function getRazorpayConfig(_req: Request, res: Response) {
  res.status(200).json({
    success: true,
    key_id: process.env.RAZORPAY_KEY_ID || '',
    test_mode: process.env.RAZORPAY_TEST_MODE === 'true',
  });
}

/**
 * Capture an authorized payment
 */
export async function capturePaymentHandler(req: Request, res: Response) {
  try {
    const validatedData = capturePaymentSchema.parse(req.body);

    const payment = await capturePayment(
      validatedData.payment_id,
      validatedData.amount,
      validatedData.currency
    );

    res.status(200).json({
      success: true,
      payment: {
        id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
        },
      });
    }

    console.error('Capture payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'CAPTURE_FAILED',
        message: error instanceof Error ? error.message : 'Failed to capture payment',
      },
    });
  }
}

/**
 * Refund a payment
 */
export async function refundPaymentHandler(req: Request, res: Response) {
  try {
    const validatedData = refundPaymentSchema.parse(req.body);

    const refund = await refundPayment(validatedData.payment_id, validatedData.amount);

    res.status(200).json({
      success: true,
      refund: {
        id: refund.id,
        payment_id: refund.payment_id,
        amount: refund.amount,
        currency: refund.currency,
        status: refund.status,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: error.errors,
        },
      });
    }

    console.error('Refund payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'REFUND_FAILED',
        message: error instanceof Error ? error.message : 'Failed to refund payment',
      },
    });
  }
}
