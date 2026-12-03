import { Request, Response } from 'express';
import { z } from 'zod';
import { emailService } from '../services/email.service.js';

const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

// Simple in-memory rate limiting (in production, use Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    // Reset or create new record
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 }); // 1 hour
    return true;
  }

  if (record.count >= 5) {
    return false; // Rate limit exceeded
  }

  record.count++;
  return true;
}

/**
 * POST /api/contact
 * Submit contact form (public endpoint)
 */
export async function submitContactForm(req: Request, res: Response) {
  try {
    // Rate limiting
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(ip)) {
      return res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again later.',
        },
      });
    }

    // Validate input
    const validation = contactFormSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: validation.error.errors,
        },
      });
    }

    const { name, email, subject, message } = validation.data;

    // Send email to support
    const supportEmail = process.env.SUPPORT_EMAIL || process.env.ADMIN_EMAIL || 'support@protonlabs.com';

    await emailService.sendEmail({
      to: supportEmail,
      subject: `Contact Form: ${subject}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>From:</strong> ${name} (${email})</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <hr>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
        <hr>
        <p style="color: #666; font-size: 12px;">
          Reply to: <a href="mailto:${email}">${email}</a><br>
          Submitted from: ${ip}<br>
          Time: ${new Date().toISOString()}
        </p>
      `,
    });

    return res.status(200).json({
      message: 'Thank you for contacting us. We will get back to you soon.',
    });
  } catch (error: any) {
    console.error('Submit contact form error:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to submit contact form. Please try again later.',
      },
    });
  }
}

/**
 * GET /api/faq
 * Get FAQ content (public endpoint)
 */
export async function getFAQ(req: Request, res: Response) {
  // In a real application, this might come from a database or CMS
  const faq = [
    {
      category: 'Ordering',
      questions: [
        {
          question: 'How do I place an order?',
          answer:
            'Browse our product catalog, add items to your cart, and proceed to checkout. You can pay online via Razorpay, use bank transfer, or place orders on credit if you have an approved credit account.',
        },
        {
          question: 'What is the minimum order quantity?',
          answer:
            'There is no minimum order quantity. You can order as few or as many units as you need. However, bulk orders may qualify for special pricing - contact us for a quote.',
        },
        {
          question: 'Can I request a custom quote?',
          answer:
            'Yes! For bulk orders or custom pricing, contact our sales team. We will prepare a detailed quote with special pricing and validity period.',
        },
      ],
    },
    {
      category: 'Payment',
      questions: [
        {
          question: 'What payment methods do you accept?',
          answer:
            'We accept online payments via Razorpay (credit/debit cards, UPI, net banking), bank transfers, and credit account payments for approved customers.',
        },
        {
          question: 'How do I apply for a credit account?',
          answer:
            'Register as a customer and contact our admin team with your organization details, GSTIN, and required credit limit. After verification, we will activate your credit account with approved terms.',
        },
        {
          question: 'What are the payment terms for credit accounts?',
          answer:
            'Payment terms are typically Net 15, Net 30, or Net 45 days depending on your approved terms. You will receive GST-compliant invoices for all credit orders.',
        },
      ],
    },
    {
      category: 'Shipping & Delivery',
      questions: [
        {
          question: 'How long does delivery take?',
          answer:
            'Standard delivery takes 3-7 business days depending on your location. You will receive a tracking number once your order is shipped.',
        },
        {
          question: 'Do you ship to all locations in India?',
          answer:
            'Yes, we ship to all pin codes across India. Shipping charges are calculated based on your location and order weight.',
        },
        {
          question: 'Can I track my order?',
          answer:
            'Yes, once your order is shipped, you will receive an email with the tracking number. You can track your shipment using this number.',
        },
      ],
    },
    {
      category: 'Returns & Refunds',
      questions: [
        {
          question: 'What is your return policy?',
          answer:
            'We accept returns for damaged or incorrect products within 7 days of delivery. Please contact support with your order number and photos of the issue.',
        },
        {
          question: 'How do I request a refund?',
          answer:
            'For eligible returns, refunds are processed within 7-10 business days after we receive the returned product. The amount will be credited to your original payment method.',
        },
      ],
    },
    {
      category: 'GST & Invoices',
      questions: [
        {
          question: 'Do you provide GST invoices?',
          answer:
            'Yes, all orders include GST-compliant invoices with proper HSN codes, CGST/SGST or IGST breakdown based on your state.',
        },
        {
          question: 'How do I download my invoice?',
          answer:
            'Log in to your account, go to Orders, and click on the specific order. You can download the PDF invoice from the order details page.',
        },
      ],
    },
    {
      category: 'Account & Support',
      questions: [
        {
          question: 'How do I reset my password?',
          answer:
            'Click on "Forgot Password" on the login page and enter your registered email. You will receive a password reset link.',
        },
        {
          question: 'How can I contact customer support?',
          answer:
            'You can reach us via email at support@protonlabs.com or call us at +91-XXXXXXXXXX during business hours (9 AM - 6 PM IST, Monday to Saturday).',
        },
      ],
    },
  ];

  return res.json({ faq });
}
