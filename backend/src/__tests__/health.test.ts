import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

describe('Health Check', () => {
  it('GET /health should return health status', async () => {
    const response = await request(app).get('/health');

    // Status can be 200 (healthy) or 503 (unhealthy) depending on DB connection
    expect([200, 503]).toContain(response.status);
    expect(response.body).toHaveProperty('status');
    expect(response.body).toHaveProperty('database');
    expect(response.body).toHaveProperty('timestamp');

    // Verify status values are correct
    if (response.status === 200) {
      expect(response.body.status).toBe('healthy');
      expect(response.body.database).toBe('connected');
    } else {
      expect(response.body.status).toBe('unhealthy');
      expect(response.body.database).toBe('disconnected');
    }
  });

  it('GET /nonexistent should return 404', async () => {
    const response = await request(app).get('/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
