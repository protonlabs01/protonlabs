import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { db } from '../db/connection.js';

describe('Authentication', () => {
  beforeEach(async () => {
    await db.deleteFrom('addresses').execute();
    await db.deleteFrom('customers').execute();
    await db.deleteFrom('users').execute();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new customer successfully', async () => {
      const response = await request(app).post('/api/auth/register').send({
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '9876543210',
        password: 'password123',
        gstin: '29ABCDE1234F1Z5',
        billingAddress: {
          line1: '123 Main Street',
          line2: 'Building A',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('userId');
      expect(response.body).toHaveProperty('customerId');
    });

    it('should reject duplicate email', async () => {
      const payload = {
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '9876543210',
        password: 'password123',
        gstin: '29ABCDE1234F1Z5',
        billingAddress: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      };

      await request(app).post('/api/auth/register').send(payload);

      const response = await request(app)
        .post('/api/auth/register')
        .send({ ...payload, gstin: '29ABCDE1234F1Z6' });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('EMAIL_EXISTS');
    });

    it('should reject duplicate GSTIN', async () => {
      const payload = {
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '9876543210',
        password: 'password123',
        gstin: '29ABCDE1234F1Z5',
        billingAddress: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      };

      await request(app).post('/api/auth/register').send(payload);

      const response = await request(app)
        .post('/api/auth/register')
        .send({ ...payload, email: 'different@testlab.com' });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('GSTIN_EXISTS');
    });

    it('should reject invalid GSTIN format', async () => {
      const response = await request(app).post('/api/auth/register').send({
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '9876543210',
        password: 'password123',
        gstin: 'INVALID',
        billingAddress: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject invalid phone number', async () => {
      const response = await request(app).post('/api/auth/register').send({
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '123',
        password: 'password123',
        gstin: '29ABCDE1234F1Z5',
        billingAddress: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login/customer', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '9876543210',
        password: 'password123',
        gstin: '29ABCDE1234F1Z5',
        billingAddress: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      });
    });

    it('should login customer successfully', async () => {
      const response = await request(app).post('/api/auth/login/customer').send({
        email: 'john@testlab.com',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe('john@testlab.com');
      expect(response.body.user.role).toBe('customer');
    });

    it('should reject invalid password', async () => {
      const response = await request(app).post('/api/auth/login/customer').send({
        email: 'john@testlab.com',
        password: 'wrongpassword',
      });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should reject non-existent email', async () => {
      const response = await request(app).post('/api/auth/login/customer').send({
        email: 'nonexistent@testlab.com',
        password: 'password123',
      });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should refresh tokens successfully', async () => {
      await request(app).post('/api/auth/register').send({
        organizationName: 'Test Lab Pvt Ltd',
        contactPerson: 'John Doe',
        email: 'john@testlab.com',
        phone: '9876543210',
        password: 'password123',
        gstin: '29ABCDE1234F1Z5',
        billingAddress: {
          line1: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
      });

      const loginResponse = await request(app).post('/api/auth/login/customer').send({
        email: 'john@testlab.com',
        password: 'password123',
      });

      const response = await request(app).post('/api/auth/refresh').send({
        refreshToken: loginResponse.body.refreshToken,
      });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(app).post('/api/auth/refresh').send({
        refreshToken: 'invalid-token',
      });

      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe('INVALID_TOKEN');
    });
  });

  describe('Protected Routes', () => {
    it('should reject requests without token', async () => {
      const response = await request(app).get('/api/protected-endpoint');

      expect([401, 404]).toContain(response.status);
    });
  });
});
