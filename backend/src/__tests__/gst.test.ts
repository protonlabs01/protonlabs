import { describe, it, expect } from 'vitest';
import { calculateGST, calculateShipping, calculateCartTotals } from '../utils/gst.js';

describe('GST Calculations', () => {
  describe('calculateGST', () => {
    it('should calculate CGST and SGST for intra-state transaction', () => {
      const result = calculateGST({
        amount: 1000,
        gstRate: 18,
        customerState: 'Maharashtra',
        supplierState: 'Maharashtra',
      });

      expect(result.type).toBe('intra-state');
      expect(result.cgst).toBe(90);
      expect(result.sgst).toBe(90);
      expect(result.total).toBe(180);
      expect(result.igst).toBeUndefined();
    });

    it('should calculate IGST for inter-state transaction', () => {
      const result = calculateGST({
        amount: 1000,
        gstRate: 18,
        customerState: 'Karnataka',
        supplierState: 'Maharashtra',
      });

      expect(result.type).toBe('inter-state');
      expect(result.igst).toBe(180);
      expect(result.total).toBe(180);
      expect(result.cgst).toBeUndefined();
      expect(result.sgst).toBeUndefined();
    });

    it('should be case-insensitive for state comparison', () => {
      const result = calculateGST({
        amount: 1000,
        gstRate: 18,
        customerState: 'maharashtra',
        supplierState: 'MAHARASHTRA',
      });

      expect(result.type).toBe('intra-state');
      expect(result.cgst).toBe(90);
      expect(result.sgst).toBe(90);
    });

    it('should handle whitespace in state names', () => {
      const result = calculateGST({
        amount: 1000,
        gstRate: 18,
        customerState: ' Maharashtra ',
        supplierState: 'Maharashtra  ',
      });

      expect(result.type).toBe('intra-state');
    });

    it('should calculate GST with different rates', () => {
      const result = calculateGST({
        amount: 1000,
        gstRate: 9,
        customerState: 'Maharashtra',
        supplierState: 'Maharashtra',
      });

      expect(result.cgst).toBe(45);
      expect(result.sgst).toBe(45);
      expect(result.total).toBe(90);
    });

    it('should round GST to 2 decimal places', () => {
      const result = calculateGST({
        amount: 333.33,
        gstRate: 18,
        customerState: 'Maharashtra',
        supplierState: 'Maharashtra',
      });

      expect(result.cgst).toBe(30);
      expect(result.sgst).toBe(30);
      expect(result.total).toBe(60);
    });
  });

  describe('calculateShipping', () => {
    it('should return 0 for orders above free shipping threshold', () => {
      expect(calculateShipping(5000)).toBe(0);
      expect(calculateShipping(10000)).toBe(0);
    });

    it('should return flat rate for orders below threshold', () => {
      expect(calculateShipping(4999)).toBe(200);
      expect(calculateShipping(1000)).toBe(200);
      expect(calculateShipping(0)).toBe(200);
    });
  });

  describe('calculateCartTotals', () => {
    it('should calculate totals for intra-state cart', () => {
      const items = [
        { quantity: 2, basePrice: 500, gstRate: 18 },
        { quantity: 1, basePrice: 1000, gstRate: 9 },
      ];

      const totals = calculateCartTotals(items, 'Maharashtra', 'Maharashtra');

      expect(totals.subtotal).toBe(2000); // (2*500) + (1*1000)
      expect(totals.gst.type).toBe('intra-state');
      expect(totals.gst.cgst).toBe(135); // (1000*18/2 + 1000*9/2) / 100
      expect(totals.gst.sgst).toBe(135);
      expect(totals.gst.total).toBe(270);
      expect(totals.shipping).toBe(200); // Below 5000 threshold
      expect(totals.total).toBe(2470); // 2000 + 270 + 200
    });

    it('should calculate totals for inter-state cart', () => {
      const items = [
        { quantity: 2, basePrice: 500, gstRate: 18 },
        { quantity: 1, basePrice: 1000, gstRate: 9 },
      ];

      const totals = calculateCartTotals(items, 'Karnataka', 'Maharashtra');

      expect(totals.subtotal).toBe(2000);
      expect(totals.gst.type).toBe('inter-state');
      expect(totals.gst.igst).toBe(270); // (1000*18 + 1000*9) / 100
      expect(totals.gst.total).toBe(270);
      expect(totals.shipping).toBe(200);
      expect(totals.total).toBe(2470);
    });

    it('should apply free shipping for high-value carts', () => {
      const items = [{ quantity: 10, basePrice: 600, gstRate: 18 }];

      const totals = calculateCartTotals(items, 'Maharashtra', 'Maharashtra');

      expect(totals.subtotal).toBe(6000);
      expect(totals.shipping).toBe(0); // Free shipping
      expect(totals.total).toBe(7080); // 6000 + 1080 GST + 0 shipping
    });

    it('should handle empty cart', () => {
      const totals = calculateCartTotals([], 'Maharashtra', 'Maharashtra');

      expect(totals.subtotal).toBe(0);
      expect(totals.gst.total).toBe(0);
      expect(totals.shipping).toBe(200); // Still charges shipping
      expect(totals.total).toBe(200);
    });
  });
});
