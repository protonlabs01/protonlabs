import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { db } from '../db/connection';
import bcrypt from 'bcrypt';

describe('Payment Recording', () => {
  let adminSessionCookie: string;
  let testCustomerId: number;
  let testInvoiceId: number;
  let testOrderId: number;

  beforeAll(async () => {
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await db
      .insertInto('users')
      .values({
        email: 'payment-admin@test.com',
        password_hash: hashedPassword,
        role: 'admin',
      })
      .returningAll()
      .executeTakeFirst();

    // Login as admin
    const loginRes = await request(app)
      .post('/api/auth/login/admin')
      .send({ email: 'payment-admin@test.com', password: 'admin123' });

    adminSessionCookie = loginRes.headers['set-cookie'][0];

    // Create test customer with credit
    const customer = await db
      .insertInto('customers')
      .values({
        organization_name: 'Test Payment Customer',
        gstin: '27AAAAA0000A1Z5',
        contact_person_name: 'Test Person',
        email: 'payment-customer@test.com',
        phone: '9876543210',
        billing_address: JSON.stringify({
          street: 'Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postal_code: '400001',
        }),
        has_credit: true,
        credit_limit: 100000,
        payment_terms: 30,
      })
      .returningAll()
      .executeTakeFirst();

    testCustomerId = customer!.id;

    // Create customer user
    await db
      .insertInto('users')
      .values({
        email: 'payment-customer@test.com',
        password_hash: hashedPassword,
        role: 'customer',
        customer_id: testCustomerId,
      })
      .execute();

    // Create test order
    const order = await db
      .insertInto('orders')
      .values({
        order_number: 'TEST-PAY-001',
        customer_id: testCustomerId,
        user_id: adminUser!.id,
        shipping_address: JSON.stringify({
          street: 'Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          postal_code: '400001',
        }),
        payment_type: 'credit',
        payment_status: 'pending',
        subtotal: 10000,
        gst_amount: 1800,
        shipping_charge: 200,
        total: 12000,
        status: 'confirmed',
      })
      .returningAll()
      .executeTakeFirst();

    testOrderId = order!.id;

    // Create test invoice
    const invoice = await db
      .insertInto('invoices')
      .values({
        invoice_number: 'INV-2024-TEST-PAY-001',
        order_id: testOrderId,
        customer_id: testCustomerId,
        invoice_date: '2024-01-01',
        due_date: '2024-01-31',
        subtotal: 10000,
        cgst_amount: 900,
        sgst_amount: 900,
        igst_amount: null,
        total: 12000,
        payment_status: 'unpaid',
        pdf_url: '/uploads/invoices/test.pdf',
      })
      .returningAll()
      .executeTakeFirst();

    testInvoiceId = invoice!.id;
  });

  afterAll(async () => {
    // Cleanup
    await db.deleteFrom('payments').where('invoice_id', '=', testInvoiceId).execute();
    await db.deleteFrom('invoices').where('id', '=', testInvoiceId).execute();
    await db.deleteFrom('orders').where('id', '=', testOrderId).execute();
    await db.deleteFrom('users').where('email', 'like', '%payment-%').execute();
    await db.deleteFrom('customers').where('id', '=', testCustomerId).execute();
  });

  describe('POST /api/admin/payments', () => {
    it('should record a full payment and mark invoice as paid', async () => {
      const res = await request(app)
        .post('/api/admin/payments')
        .set('Cookie', adminSessionCookie)
        .send({
          invoice_id: testInvoiceId,
          amount: 12000,
          payment_date: '2024-01-15',
          payment_method: 'bank_transfer',
          reference_number: 'TXN123456',
          notes: 'Full payment received',
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toContain('Payment recorded successfully');
      expect(res.body.remaining_balance).toBe(0);

      // Verify invoice is marked as paid
      const invoice = await db
        .selectFrom('invoices')
        .where('id', '=', testInvoiceId)
        .select(['payment_status', 'paid_at'])
        .executeTakeFirst();

      expect(invoice?.payment_status).toBe('paid');
      expect(invoice?.paid_at).not.toBeNull();

      // Verify payment record
      const payment = await db
        .selectFrom('payments')
        .where('invoice_id', '=', testInvoiceId)
        .selectAll()
        .executeTakeFirst();

      expect(payment).toBeDefined();
      expect(Number(payment!.amount)).toBe(12000);
      expect(payment!.payment_method).toBe('bank_transfer');
      expect(payment!.reference_number).toBe('TXN123456');
    });

    it('should record partial payment and keep invoice unpaid', async () => {
      // Create another invoice for partial payment test
      const order2 = await db
        .insertInto('orders')
        .values({
          order_number: 'TEST-PAY-002',
          customer_id: testCustomerId,
          user_id: 1,
          shipping_address: JSON.stringify({ street: 'Test' }),
          payment_type: 'credit',
          payment_status: 'pending',
          subtotal: 10000,
          gst_amount: 1800,
          shipping_charge: 200,
          total: 12000,
          status: 'confirmed',
        })
        .returningAll()
        .executeTakeFirst();

      const invoice2 = await db
        .insertInto('invoices')
        .values({
          invoice_number: 'INV-2024-TEST-PAY-002',
          order_id: order2!.id,
          customer_id: testCustomerId,
          invoice_date: '2024-01-01',
          due_date: '2024-01-31',
          subtotal: 10000,
          cgst_amount: 900,
          sgst_amount: 900,
          igst_amount: null,
          total: 12000,
          payment_status: 'unpaid',
          pdf_url: '/uploads/invoices/test2.pdf',
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .post('/api/admin/payments')
        .set('Cookie', adminSessionCookie)
        .send({
          invoice_id: invoice2!.id,
          amount: 6000,
          payment_date: '2024-01-15',
          payment_method: 'check',
          reference_number: 'CHK789',
          notes: 'Partial payment - 50%',
        });

      expect(res.status).toBe(201);
      expect(res.body.remaining_balance).toBe(6000);

      // Verify invoice is still unpaid
      const invoice = await db
        .selectFrom('invoices')
        .where('id', '=', invoice2!.id)
        .select(['payment_status'])
        .executeTakeFirst();

      expect(invoice?.payment_status).toBe('unpaid');

      // Cleanup
      await db.deleteFrom('payments').where('invoice_id', '=', invoice2!.id).execute();
      await db.deleteFrom('invoices').where('id', '=', invoice2!.id).execute();
      await db.deleteFrom('orders').where('id', '=', order2!.id).execute();
    });

    it('should reject payment exceeding remaining balance', async () => {
      // Create another invoice
      const order3 = await db
        .insertInto('orders')
        .values({
          order_number: 'TEST-PAY-003',
          customer_id: testCustomerId,
          user_id: 1,
          shipping_address: JSON.stringify({ street: 'Test' }),
          payment_type: 'credit',
          payment_status: 'pending',
          subtotal: 10000,
          gst_amount: 1800,
          shipping_charge: 200,
          total: 12000,
          status: 'confirmed',
        })
        .returningAll()
        .executeTakeFirst();

      const invoice3 = await db
        .insertInto('invoices')
        .values({
          invoice_number: 'INV-2024-TEST-PAY-003',
          order_id: order3!.id,
          customer_id: testCustomerId,
          invoice_date: '2024-01-01',
          due_date: '2024-01-31',
          subtotal: 10000,
          cgst_amount: 900,
          sgst_amount: 900,
          igst_amount: null,
          total: 12000,
          payment_status: 'unpaid',
          pdf_url: '/uploads/invoices/test3.pdf',
        })
        .returningAll()
        .executeTakeFirst();

      const res = await request(app)
        .post('/api/admin/payments')
        .set('Cookie', adminSessionCookie)
        .send({
          invoice_id: invoice3!.id,
          amount: 15000, // More than invoice total
          payment_date: '2024-01-15',
          payment_method: 'cash',
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('AMOUNT_EXCEEDS_REMAINING');

      // Cleanup
      await db.deleteFrom('invoices').where('id', '=', invoice3!.id).execute();
      await db.deleteFrom('orders').where('id', '=', order3!.id).execute();
    });

    it('should reject payment for already paid invoice', async () => {
      // Try to record another payment on the first invoice (already paid)
      const res = await request(app)
        .post('/api/admin/payments')
        .set('Cookie', adminSessionCookie)
        .send({
          invoice_id: testInvoiceId,
          amount: 1000,
          payment_date: '2024-01-16',
          payment_method: 'cash',
        });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('ALREADY_PAID');
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/admin/payments')
        .send({
          invoice_id: testInvoiceId,
          amount: 1000,
          payment_date: '2024-01-15',
          payment_method: 'cash',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/admin/payments', () => {
    it('should list all payments', async () => {
      const res = await request(app)
        .get('/api/admin/payments')
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.payments).toBeDefined();
      expect(Array.isArray(res.body.payments)).toBe(true);
      expect(res.body.payments.length).toBeGreaterThan(0);
    });

    it('should filter payments by customer', async () => {
      const res = await request(app)
        .get(`/api/admin/payments?customer_id=${testCustomerId}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.payments).toBeDefined();
    });
  });

  describe('GET /api/admin/payments/invoice/:invoiceId', () => {
    it('should get payments for specific invoice', async () => {
      const res = await request(app)
        .get(`/api/admin/payments/invoice/${testInvoiceId}`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.invoice).toBeDefined();
      expect(res.body.payments).toBeDefined();
      expect(res.body.summary).toBeDefined();
      expect(res.body.summary.total_paid).toBe(12000);
      expect(res.body.summary.remaining_balance).toBe(0);
    });
  });

  describe('GET /api/admin/payments/customers/:customerId/outstanding', () => {
    it('should calculate customer outstanding balance', async () => {
      const res = await request(app)
        .get(`/api/admin/payments/customers/${testCustomerId}/outstanding`)
        .set('Cookie', adminSessionCookie);

      expect(res.status).toBe(200);
      expect(res.body.customer).toBeDefined();
      expect(res.body.outstanding_balance).toBeDefined();
      expect(res.body.available_credit).toBeDefined();
      expect(res.body.unpaid_invoices).toBeDefined();

      // Outstanding should be 0 since we paid the invoice
      expect(res.body.outstanding_balance).toBe(0);
      // Available credit should be full credit limit
      expect(res.body.available_credit).toBe(100000);
    });
  });
});
