import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

class EmailService {
  private transporter: Transporter | null = null;
  private readonly fromEmail: string;
  private readonly fromName: string;

  constructor() {
    this.fromEmail = process.env.EMAIL_FROM || 'noreply@protonlabs.com';
    this.fromName = process.env.EMAIL_FROM_NAME || 'Proton Labs';
    this.initialize();
  }

  private initialize() {
    // Skip email initialization in test environment
    if (process.env.NODE_ENV === 'test') {
      console.log('Email service: Skipping initialization in test environment');
      return;
    }

    const sesConfig = {
      host: process.env.AWS_SES_HOST || 'email-smtp.us-east-1.amazonaws.com',
      port: parseInt(process.env.AWS_SES_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.AWS_SES_ACCESS_KEY,
        pass: process.env.AWS_SES_SECRET_KEY,
      },
    };

    // Check if SES credentials are configured
    if (!sesConfig.auth.user || !sesConfig.auth.pass) {
      console.warn('Email service: AWS SES credentials not configured. Emails will not be sent.');
      return;
    }

    try {
      this.transporter = nodemailer.createTransport(sesConfig);
      console.log('Email service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize email service:', error);
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    // In test environment or if transporter not configured, log and return success
    if (!this.transporter) {
      console.log(`[Email Mock] To: ${options.to}, Subject: ${options.subject}`);
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromEmail}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
      console.log(`Email sent successfully to ${options.to}`);
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  async sendOrderConfirmation(data: {
    to: string;
    customerName: string;
    orderNumber: string;
    orderDate: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    subtotal: number;
    gstAmount: number;
    shippingCharge: number;
    total: number;
    paymentType: string;
  }): Promise<boolean> {
    const itemsHtml = data.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹${item.price.toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">Proton Labs</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Order Confirmation</p>
  </div>

  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Dear ${data.customerName},</p>

    <p style="font-size: 16px; margin-bottom: 20px;">
      Thank you for your order! We're pleased to confirm that we've received your order and it's being processed.
    </p>

    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h2 style="color: #667eea; margin-top: 0; font-size: 20px;">Order Details</h2>
      <p style="margin: 5px 0;"><strong>Order Number:</strong> ${data.orderNumber}</p>
      <p style="margin: 5px 0;"><strong>Order Date:</strong> ${data.orderDate}</p>
      <p style="margin: 5px 0;"><strong>Payment Method:</strong> ${data.paymentType === 'credit' ? 'Credit Account' : data.paymentType === 'bank_transfer' ? 'Bank Transfer' : 'Online Payment'}</p>
    </div>

    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h2 style="color: #667eea; margin-top: 0; font-size: 20px;">Items Ordered</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Item</th>
            <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">Qty</th>
            <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e5e7eb;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #e5e7eb;">
        <div style="display: flex; justify-content: space-between; margin: 8px 0;">
          <span>Subtotal:</span>
          <span>₹${data.subtotal.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 8px 0;">
          <span>GST:</span>
          <span>₹${data.gstAmount.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 8px 0;">
          <span>Shipping:</span>
          <span>₹${data.shippingCharge.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 15px 0 0 0; padding-top: 15px; border-top: 2px solid #667eea; font-size: 18px; font-weight: bold;">
          <span>Total:</span>
          <span style="color: #667eea;">₹${data.total.toFixed(2)}</span>
        </div>
      </div>
    </div>

    <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
      You will receive another email when your order ships. If you have any questions, please don't hesitate to contact us.
    </p>

    <div style="text-align: center; margin-top: 30px;">
      <p style="color: #6b7280; font-size: 12px; margin: 5px 0;">
        © 2024 Proton Labs. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to: data.to,
      subject: `Order Confirmation - ${data.orderNumber}`,
      html,
    });
  }

  async sendOrderShipped(data: {
    to: string;
    customerName: string;
    orderNumber: string;
    trackingNumber: string;
    estimatedDelivery?: string;
  }): Promise<boolean> {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Shipped</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">Proton Labs</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your Order Has Shipped! 🚚</p>
  </div>

  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Dear ${data.customerName},</p>

    <p style="font-size: 16px; margin-bottom: 20px;">
      Great news! Your order has been shipped and is on its way to you.
    </p>

    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h2 style="color: #667eea; margin-top: 0; font-size: 20px;">Shipping Details</h2>
      <p style="margin: 5px 0;"><strong>Order Number:</strong> ${data.orderNumber}</p>
      <p style="margin: 5px 0;"><strong>Tracking Number:</strong> <span style="color: #667eea; font-weight: bold;">${data.trackingNumber}</span></p>
      ${data.estimatedDelivery ? `<p style="margin: 5px 0;"><strong>Estimated Delivery:</strong> ${data.estimatedDelivery}</p>` : ''}
    </div>

    <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
      You can use the tracking number above to track your shipment with the courier service.
    </p>

    <div style="text-align: center; margin-top: 30px;">
      <p style="color: #6b7280; font-size: 12px; margin: 5px 0;">
        © 2024 Proton Labs. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to: data.to,
      subject: `Order Shipped - ${data.orderNumber}`,
      html,
    });
  }

  async sendInvoiceAvailable(data: {
    to: string;
    customerName: string;
    invoiceNumber: string;
    orderNumber: string;
    invoiceDate: string;
    dueDate: string;
    total: number;
    paymentStatus: string;
  }): Promise<boolean> {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice Available</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">Proton Labs</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Invoice Available</p>
  </div>

  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Dear ${data.customerName},</p>

    <p style="font-size: 16px; margin-bottom: 20px;">
      Your invoice is now available for order ${data.orderNumber}.
    </p>

    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h2 style="color: #667eea; margin-top: 0; font-size: 20px;">Invoice Details</h2>
      <p style="margin: 5px 0;"><strong>Invoice Number:</strong> ${data.invoiceNumber}</p>
      <p style="margin: 5px 0;"><strong>Order Number:</strong> ${data.orderNumber}</p>
      <p style="margin: 5px 0;"><strong>Invoice Date:</strong> ${data.invoiceDate}</p>
      <p style="margin: 5px 0;"><strong>Due Date:</strong> ${data.dueDate}</p>
      <p style="margin: 5px 0;"><strong>Amount:</strong> <span style="color: #667eea; font-weight: bold; font-size: 18px;">₹${data.total.toFixed(2)}</span></p>
      <p style="margin: 5px 0;"><strong>Payment Status:</strong> ${data.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Unpaid'}</p>
    </div>

    ${
      data.paymentStatus === 'unpaid'
        ? `
    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
      <p style="margin: 0; color: #92400e;">
        <strong>Payment Due:</strong> Please ensure payment is made by ${data.dueDate}.
      </p>
    </div>
    `
        : ''
    }

    <p style="font-size: 14px; color: #6b7280; margin-top: 30px;">
      You can download your invoice from your account dashboard. If you have any questions about this invoice, please contact us.
    </p>

    <div style="text-align: center; margin-top: 30px;">
      <p style="color: #6b7280; font-size: 12px; margin: 5px 0;">
        © 2024 Proton Labs. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to: data.to,
      subject: `Invoice ${data.invoiceNumber} - ${data.orderNumber}`,
      html,
    });
  }

  async sendNewOrderNotification(data: {
    orderNumber: string;
    customerName: string;
    total: number;
    paymentType: string;
    itemCount: number;
  }): Promise<boolean> {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@protonlabs.com';

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Order Received</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">🎉 New Order Received</h1>
  </div>

  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">
      A new order has been placed and requires your attention.
    </p>

    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h2 style="color: #10b981; margin-top: 0; font-size: 20px;">Order Summary</h2>
      <p style="margin: 5px 0;"><strong>Order Number:</strong> ${data.orderNumber}</p>
      <p style="margin: 5px 0;"><strong>Customer:</strong> ${data.customerName}</p>
      <p style="margin: 5px 0;"><strong>Items:</strong> ${data.itemCount}</p>
      <p style="margin: 5px 0;"><strong>Total:</strong> <span style="color: #10b981; font-weight: bold; font-size: 18px;">₹${data.total.toFixed(2)}</span></p>
      <p style="margin: 5px 0;"><strong>Payment:</strong> ${data.paymentType === 'credit' ? 'Credit Account' : data.paymentType === 'bank_transfer' ? 'Bank Transfer' : 'Online Payment'}</p>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/admin/orders"
         style="display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
        View Order in Admin Panel
      </a>
    </div>

    <div style="text-align: center; margin-top: 30px;">
      <p style="color: #6b7280; font-size: 12px; margin: 5px 0;">
        © 2024 Proton Labs Admin
      </p>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to: adminEmail,
      subject: `New Order: ${data.orderNumber}`,
      html,
    });
  }

  async sendCreditReviewNotification(data: {
    orderNumber: string;
    customerName: string;
    orderTotal: number;
    availableCredit: number;
    overLimitAmount: number;
  }): Promise<boolean> {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@protonlabs.com';

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Credit Review Needed</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Credit Review Needed</h1>
  </div>

  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">
      An order has been placed that exceeds the customer's available credit limit and requires your review.
    </p>

    <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <h2 style="color: #f59e0b; margin-top: 0; font-size: 20px;">Order Details</h2>
      <p style="margin: 5px 0;"><strong>Order Number:</strong> ${data.orderNumber}</p>
      <p style="margin: 5px 0;"><strong>Customer:</strong> ${data.customerName}</p>
      <p style="margin: 5px 0;"><strong>Order Total:</strong> ₹${data.orderTotal.toFixed(2)}</p>
      <p style="margin: 5px 0;"><strong>Available Credit:</strong> ₹${data.availableCredit.toFixed(2)}</p>
      <p style="margin: 5px 0;"><strong>Over-Limit Amount:</strong> <span style="color: #dc2626; font-weight: bold;">₹${data.overLimitAmount.toFixed(2)}</span></p>
    </div>

    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
      <p style="margin: 0; color: #92400e;">
        <strong>Action Required:</strong> Please review this order and either approve the credit extension or contact the customer to arrange payment.
      </p>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/admin/credit-review"
         style="display: inline-block; background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
        Review Credit Request
      </a>
    </div>

    <div style="text-align: center; margin-top: 30px;">
      <p style="color: #6b7280; font-size: 12px; margin: 5px 0;">
        © 2024 Proton Labs Admin
      </p>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to: adminEmail,
      subject: `Credit Review Required: ${data.orderNumber}`,
      html,
    });
  }
}

// Export singleton instance
export const emailService = new EmailService();
