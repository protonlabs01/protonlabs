import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import type { Database } from './types.js';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'protonlabs_dev',
  user: process.env.DB_USER || (process.env.NODE_ENV === 'test' ? 'postgres' : undefined),
  password: process.env.DB_PASSWORD || (process.env.NODE_ENV === 'test' ? 'postgres' : undefined),
  max: 10,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

export const db = new Kysely<Database>({
  dialect: new PostgresDialect({ pool }),
});

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await db.selectFrom('system_config').select('id').limit(1).execute();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export async function closeDatabaseConnection(): Promise<void> {
  await db.destroy();
}
