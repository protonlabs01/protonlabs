import { db } from '../db/connection.js';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { emailService } from './email.service.js';

interface InvoiceData {
  orderId: number;
  customerId: number;
  invoiceDate: string;
  dueDate: string;
  items: Array<{
    name: string;
    hsn_code: string;
    quantity: number;
    unit_price: number;
    gst_rate: number;
    total: number;
  }>;
  subtotal: number;
  cgst_amount: number | null;
  sgst_amount: number | null;
  igst_amount: number | null;
  total: number;
  customer: {
    organization_name: string;
    gstin: string;
    billing_address: any;
  };
  order_number: string;
}

export async function generateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;

  // Get the last invoice number for this year
  const lastInvoice = await db
    .selectFrom('invoices')
    .select(['invoice_number'])
    .where('invoice_number', 'like', `${prefix}%`)
    .orderBy('invoice_number', 'desc')
    .limit(1)
    .executeTakeFirst();

  let sequence = 1;
  if (lastInvoice) {
    const lastSequence = parseInt(lastInvoice.invoice_number.split('-')[2]);
    sequence = lastSequence + 1;
  }

  return `${prefix}${sequence.toString().padStart(5, '0')}`;
}

export async function calculateGST(
  subtotal: number,
  items: Array<{ quantity: number; unit_price: number; gst_rate: number }>,
  customerState: string,
  supplierState: string = 'Maharashtra' // Default supplier state
): Promise<{
  cgst_amount: number | null;
  sgst_amount: number | null;
  igst_amount: number | null;
}> {
  // Calculate total GST amount
  let totalGST = 0;
  for (const item of items) {
    const itemTotal = item.quantity * item.unit_price;
    const gstAmount = itemTotal * (item.gst_rate / 100);
    totalGST += gstAmount;
  }

  // Determine if intra-state (CGST+SGST) or inter-state (IGST)
  if (customerState === supplierState) {
    // Intra-state: CGST + SGST
    const cgst = totalGST / 2;
    const sgst = totalGST / 2;
    return {
      cgst_amount: parseFloat(cgst.toFixed(2)),
      sgst_amount: parseFloat(sgst.toFixed(2)),
      igst_amount: null,
    };
  } else {
    // Inter-state: IGST
    return {
      cgst_amount: null,
      sgst_amount: null,
      igst_amount: parseFloat(totalGST.toFixed(2)),
    };
  }
}

export async function createInvoice(orderId: number): Promise<number> {
  // Get order details with items
  const order = await db
    .selectFrom('orders')
    .innerJoin('customers', 'orders.customer_id', 'customers.id')
    .select([
      'orders.id as order_id',
      'orders.order_number',
      'orders.customer_id',
      'orders.total_amount',
      'orders.created_at',
      'customers.organization_name',
      'customers.gstin',
      'customers.billing_address',
      'customers.payment_terms',
    ])
    .where('orders.id', '=', orderId)
    .executeTakeFirst();

  if (!order) {
    throw new Error('Order not found');
  }

  // Get order items
  const orderItems = await db
    .selectFrom('order_items')
    .innerJoin('products', 'order_items.product_id', 'products.id')
    .select([
      'products.name',
      'products.hsn_code',
      'products.gst_rate',
      'order_items.quantity',
      'order_items.unit_price',
      'order_items.total_price',
    ])
    .where('order_items.order_id', '=', orderId)
    .execute();

  // Calculate subtotal (amount before GST)
  const subtotal = orderItems.reduce((sum, item) => {
    const itemSubtotal = item.quantity * item.unit_price;
    return sum + itemSubtotal;
  }, 0);

  // Calculate GST
  const customerState = (order.billing_address as any).state;
  const gst = await calculateGST(
    subtotal,
    orderItems.map(item => ({
      quantity: item.quantity,
      unit_price: item.unit_price,
      gst_rate: item.gst_rate,
    })),
    customerState
  );

  // Generate invoice number
  const invoiceNumber = await generateInvoiceNumber();

  // Calculate dates
  const invoiceDate = new Date().toISOString().split('T')[0];
  const paymentTerms = order.payment_terms || 30;
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + paymentTerms);
  const dueDateString = dueDate.toISOString().split('T')[0];

  // Calculate total
  const total = subtotal + (gst.cgst_amount || 0) + (gst.sgst_amount || 0) + (gst.igst_amount || 0);

  // Create invoice record
  const invoice = await db
    .insertInto('invoices')
    .values({
      invoice_number: invoiceNumber,
      order_id: orderId,
      customer_id: order.customer_id,
      invoice_date: invoiceDate,
      due_date: dueDateString,
      subtotal: parseFloat(subtotal.toFixed(2)),
      cgst_amount: gst.cgst_amount,
      sgst_amount: gst.sgst_amount,
      igst_amount: gst.igst_amount,
      total: parseFloat(total.toFixed(2)),
      payment_status: 'unpaid',
      paid_at: null,
      pdf_url: null,
    })
    .returningAll()
    .executeTakeFirst();

  if (!invoice) {
    throw new Error('Failed to create invoice');
  }

  // Generate PDF
  const invoiceData: InvoiceData = {
    orderId: order.order_id,
    customerId: order.customer_id,
    invoiceDate,
    dueDate: dueDateString,
    items: orderItems.map(item => ({
      name: item.name,
      hsn_code: item.hsn_code,
      quantity: item.quantity,
      unit_price: item.unit_price,
      gst_rate: item.gst_rate,
      total: item.total_price,
    })),
    subtotal: parseFloat(subtotal.toFixed(2)),
    cgst_amount: gst.cgst_amount,
    sgst_amount: gst.sgst_amount,
    igst_amount: gst.igst_amount,
    total: parseFloat(total.toFixed(2)),
    customer: {
      organization_name: order.organization_name,
      gstin: order.gstin,
      billing_address: order.billing_address,
    },
    order_number: order.order_number,
  };

  const pdfPath = await generateInvoicePDF(invoice.id, invoiceNumber, invoiceData);

  // Update invoice with PDF path
  await db
    .updateTable('invoices')
    .set({ pdf_url: pdfPath })
    .where('id', '=', invoice.id)
    .execute();

  // Send invoice available email asynchronously
  sendInvoiceAvailableEmail(invoice.id, invoiceNumber, order.order_number, invoiceDate, dueDateString, parseFloat(total.toFixed(2)), order.customer_id).catch((error) =>
    console.error('Failed to send invoice available email:', error)
  );

  return invoice.id;
}

export async function generateInvoicePDF(
  invoiceId: number,
  invoiceNumber: string,
  data: InvoiceData
): Promise<string> {
  const uploadsDir = path.join(process.cwd(), 'uploads', 'invoices');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const fileName = `${invoiceNumber}.pdf`;
  const filePath = path.join(uploadsDir, fileName);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Header
    doc.fontSize(20).text('TAX INVOICE', { align: 'center' });
    doc.moveDown();

    // Supplier details (left side)
    doc.fontSize(12).text('Proton Labs', { continued: false });
    doc.fontSize(10).text('123 Business Street');
    doc.text('Mumbai, Maharashtra 400001');
    doc.text('GSTIN: 27AAAAA0000A1Z5');
    doc.moveDown();

    // Invoice details (right side)
    doc.fontSize(10)
      .text(`Invoice No: ${invoiceNumber}`, 400, 100)
      .text(`Invoice Date: ${data.invoiceDate}`, 400, 115)
      .text(`Due Date: ${data.dueDate}`, 400, 130)
      .text(`Order No: ${data.order_number}`, 400, 145);

    doc.moveDown(2);

    // Customer details
    doc.fontSize(12).text('Bill To:');
    doc.fontSize(10).text(data.customer.organization_name);
    doc.text(data.customer.billing_address.line1);
    if (data.customer.billing_address.line2) {
      doc.text(data.customer.billing_address.line2);
    }
    doc.text(
      `${data.customer.billing_address.city}, ${data.customer.billing_address.state} ${data.customer.billing_address.pincode}`
    );
    doc.text(`GSTIN: ${data.customer.gstin}`);
    doc.moveDown(2);

    // Table header
    const tableTop = doc.y;
    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('Item', 50, tableTop);
    doc.text('HSN', 200, tableTop);
    doc.text('Qty', 280, tableTop);
    doc.text('Rate', 330, tableTop, { width: 70, align: 'right' });
    doc.text('GST%', 400, tableTop, { width: 50, align: 'right' });
    doc.text('Amount', 450, tableTop, { width: 90, align: 'right' });

    doc.moveTo(50, tableTop + 15).lineTo(540, tableTop + 15).stroke();

    // Table rows
    let y = tableTop + 25;
    doc.font('Helvetica');
    for (const item of data.items) {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.text(item.name.substring(0, 30), 50, y, { width: 140 });
      doc.text(item.hsn_code, 200, y);
      doc.text(item.quantity.toString(), 280, y);
      doc.text(item.unit_price.toFixed(2), 330, y, { width: 70, align: 'right' });
      doc.text(item.gst_rate.toFixed(1), 400, y, { width: 50, align: 'right' });
      doc.text((item.quantity * item.unit_price).toFixed(2), 450, y, { width: 90, align: 'right' });

      y += 25;
    }

    doc.moveTo(50, y).lineTo(540, y).stroke();
    y += 15;

    // Totals
    doc.font('Helvetica');
    doc.text('Subtotal:', 400, y);
    doc.text(data.subtotal.toFixed(2), 450, y, { width: 90, align: 'right' });
    y += 20;

    if (data.cgst_amount && data.sgst_amount) {
      doc.text('CGST:', 400, y);
      doc.text(data.cgst_amount.toFixed(2), 450, y, { width: 90, align: 'right' });
      y += 20;

      doc.text('SGST:', 400, y);
      doc.text(data.sgst_amount.toFixed(2), 450, y, { width: 90, align: 'right' });
      y += 20;
    } else if (data.igst_amount) {
      doc.text('IGST:', 400, y);
      doc.text(data.igst_amount.toFixed(2), 450, y, { width: 90, align: 'right' });
      y += 20;
    }

    doc.font('Helvetica-Bold');
    doc.fontSize(12);
    doc.text('Total:', 400, y);
    doc.text(data.total.toFixed(2), 450, y, { width: 90, align: 'right' });

    // Footer
    doc.fontSize(8).font('Helvetica').text(
      'Thank you for your business!',
      50,
      750,
      { align: 'center' }
    );

    doc.end();

    stream.on('finish', () => {
      resolve(`/uploads/invoices/${fileName}`);
    });

    stream.on('error', reject);
  });
}

// Helper function for sending invoice available email
async function sendInvoiceAvailableEmail(
  invoiceId: number,
  invoiceNumber: string,
  orderNumber: string,
  invoiceDate: string,
  dueDate: string,
  total: number,
  customerId: number
) {
  try {
    // Get customer and user email
    const customer = await db
      .selectFrom('customers')
      .innerJoin('users', 'users.customer_id', 'customers.id')
      .where('customers.id', '=', customerId)
      .select([
        'customers.contact_person_name',
        'users.email',
      ])
      .executeTakeFirst();

    if (!customer || !customer.email) {
      return;
    }

    const formattedInvoiceDate = new Date(invoiceDate).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const formattedDueDate = new Date(dueDate).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    await emailService.sendInvoiceAvailable({
      to: customer.email,
      customerName: customer.contact_person_name || 'Customer',
      invoiceNumber,
      orderNumber,
      invoiceDate: formattedInvoiceDate,
      dueDate: formattedDueDate,
      total,
      paymentStatus: 'unpaid',
    });
  } catch (error) {
    console.error('Failed to send invoice available email:', error);
  }
}
