/**
 * GST calculation utilities for B2B chemical e-commerce
 *
 * GST rules:
 * - Intra-state (same state): CGST + SGST (each half of total GST rate)
 * - Inter-state (different states): IGST (full GST rate)
 */

export interface GSTBreakdown {
  type: 'intra-state' | 'inter-state';
  cgst?: number;
  sgst?: number;
  igst?: number;
  total: number;
}

export interface GSTCalculationInput {
  amount: number;
  gstRate: number; // e.g., 18 for 18%
  customerState: string;
  supplierState: string;
}

/**
 * Calculate GST breakdown based on customer and supplier states
 * @param input - Calculation parameters
 * @returns GST breakdown with CGST/SGST or IGST
 */
export function calculateGST(input: GSTCalculationInput): GSTBreakdown {
  const { amount, gstRate, customerState, supplierState } = input;

  // Normalize state names for comparison (case-insensitive, trim whitespace)
  const normalizedCustomerState = customerState.trim().toLowerCase();
  const normalizedSupplierState = supplierState.trim().toLowerCase();

  const isIntraState = normalizedCustomerState === normalizedSupplierState;
  const gstAmount = (amount * gstRate) / 100;

  if (isIntraState) {
    // Intra-state: Split GST equally between CGST and SGST
    const halfGST = gstAmount / 2;
    return {
      type: 'intra-state',
      cgst: parseFloat(halfGST.toFixed(2)),
      sgst: parseFloat(halfGST.toFixed(2)),
      total: parseFloat(gstAmount.toFixed(2)),
    };
  } else {
    // Inter-state: Full GST as IGST
    return {
      type: 'inter-state',
      igst: parseFloat(gstAmount.toFixed(2)),
      total: parseFloat(gstAmount.toFixed(2)),
    };
  }
}

/**
 * Calculate shipping charge based on subtotal
 * Free shipping above threshold, otherwise flat rate
 */
export function calculateShipping(subtotal: number): number {
  const FREE_SHIPPING_THRESHOLD = 5000; // ₹5000
  const FLAT_SHIPPING_RATE = 200; // ₹200

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return FLAT_SHIPPING_RATE;
}

export interface CartTotals {
  subtotal: number;
  gst: GSTBreakdown;
  shipping: number;
  total: number;
}

export interface CartItemForCalculation {
  quantity: number;
  basePrice: number;
  gstRate: number;
}

/**
 * Calculate cart totals with GST breakdown and shipping
 */
export function calculateCartTotals(
  items: CartItemForCalculation[],
  customerState: string,
  supplierState: string = 'Maharashtra' // Default supplier state
): CartTotals {
  // Calculate subtotal (sum of all item prices before GST)
  const subtotal = items.reduce((sum, item) => {
    return sum + item.quantity * item.basePrice;
  }, 0);

  // Calculate total GST across all items
  let totalCGST = 0;
  let totalSGST = 0;
  let totalIGST = 0;

  items.forEach((item) => {
    const itemAmount = item.quantity * item.basePrice;
    const itemGST = calculateGST({
      amount: itemAmount,
      gstRate: item.gstRate,
      customerState,
      supplierState,
    });

    if (itemGST.type === 'intra-state') {
      totalCGST += itemGST.cgst || 0;
      totalSGST += itemGST.sgst || 0;
    } else {
      totalIGST += itemGST.igst || 0;
    }
  });

  const isIntraState =
    customerState.trim().toLowerCase() === supplierState.trim().toLowerCase();

  const gst: GSTBreakdown = isIntraState
    ? {
        type: 'intra-state',
        cgst: parseFloat(totalCGST.toFixed(2)),
        sgst: parseFloat(totalSGST.toFixed(2)),
        total: parseFloat((totalCGST + totalSGST).toFixed(2)),
      }
    : {
        type: 'inter-state',
        igst: parseFloat(totalIGST.toFixed(2)),
        total: parseFloat(totalIGST.toFixed(2)),
      };

  const shipping = calculateShipping(subtotal);
  const total = subtotal + gst.total + shipping;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    gst,
    shipping,
    total: parseFloat(total.toFixed(2)),
  };
}
