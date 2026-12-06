import { Request, Response } from 'express';

/**
 * GET /api/config/razorpay
 * Get Razorpay public configuration for frontend
 */
export async function getRazorpayConfig(req: Request, res: Response) {
  try {
    const isTestMode = process.env.RAZORPAY_TEST_MODE === 'true' || process.env.NODE_ENV !== 'production';
    const keyId = process.env.RAZORPAY_KEY_ID;

    if (!keyId) {
      return res.json({
        enabled: false,
        testMode: true,
        message: 'Razorpay not configured. Please set up Razorpay keys in environment variables.',
      });
    }

    return res.json({
      enabled: true,
      keyId,
      testMode: isTestMode,
      message: isTestMode
        ? 'Running in TEST mode. Use test card: 4111 1111 1111 1111'
        : 'Running in LIVE mode',
    });
  } catch (error) {
    console.error('Get Razorpay config error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get payment configuration' },
    });
  }
}

/**
 * GET /api/config/environment
 * Get environment information
 */
export async function getEnvironmentConfig(req: Request, res: Response) {
  try {
    return res.json({
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
      features: {
        razorpay: !!process.env.RAZORPAY_KEY_ID,
        email: !!process.env.EMAIL_FROM,
        s3Upload: !!process.env.AWS_ACCESS_KEY_ID,
      },
    });
  } catch (error) {
    console.error('Get environment config error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Failed to get environment configuration' },
    });
  }
}
