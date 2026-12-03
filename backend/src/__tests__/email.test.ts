import { describe, it, expect } from 'vitest';
import { emailService } from '../services/email.service';

describe('Email Service', () => {
  describe('sendOrderConfirmation', () => {
    it('should send order confirmation email (mocked in test)', async () => {
      const result = await emailService.sendOrderConfirmation({
        to: 'customer@example.com',
        customerName: 'John Doe',
        orderNumber: 'ORD-2024-TEST001',
        orderDate: 'January 1, 2024',
        items: [
          { name: 'Test Product 1', quantity: 2, price: 100 },
          { name: 'Test Product 2', quantity: 1, price: 200 },
        ],
        subtotal: 400,
        gstAmount: 72,
        shippingCharge: 50,
        total: 522,
        paymentType: 'razorpay',
      });

      // In test environment, email service returns true without actually sending
      expect(result).toBe(true);
    });
  });

  describe('sendOrderShipped', () => {
    it('should send order shipped email (mocked in test)', async () => {
      const result = await emailService.sendOrderShipped({
        to: 'customer@example.com',
        customerName: 'John Doe',
        orderNumber: 'ORD-2024-TEST001',
        trackingNumber: 'TRACK123456',
        estimatedDelivery: 'January 5, 2024',
      });

      expect(result).toBe(true);
    });
  });

  describe('sendInvoiceAvailable', () => {
    it('should send invoice available email (mocked in test)', async () => {
      const result = await emailService.sendInvoiceAvailable({
        to: 'customer@example.com',
        customerName: 'John Doe',
        invoiceNumber: 'INV-2024-00001',
        orderNumber: 'ORD-2024-TEST001',
        invoiceDate: 'January 1, 2024',
        dueDate: 'January 31, 2024',
        total: 522,
        paymentStatus: 'unpaid',
      });

      expect(result).toBe(true);
    });
  });

  describe('sendNewOrderNotification', () => {
    it('should send new order notification to admin (mocked in test)', async () => {
      const result = await emailService.sendNewOrderNotification({
        orderNumber: 'ORD-2024-TEST001',
        customerName: 'ABC Labs',
        total: 522,
        paymentType: 'credit',
        itemCount: 3,
      });

      expect(result).toBe(true);
    });
  });

  describe('sendCreditReviewNotification', () => {
    it('should send credit review notification to admin (mocked in test)', async () => {
      const result = await emailService.sendCreditReviewNotification({
        orderNumber: 'ORD-2024-TEST001',
        customerName: 'ABC Labs',
        orderTotal: 150000,
        availableCredit: 100000,
        overLimitAmount: 50000,
      });

      expect(result).toBe(true);
    });
  });
});
