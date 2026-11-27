import { config } from 'dotenv';
import { db } from './src/db/connection.js';

config({ path: '.env.test' });

async function test() {
  try {
    const tables = await db.introspection.getTables();
    console.log('Tables:', tables.map(t => t.name));
  } catch (e: any) {
    console.error('Error:', e.message);
  }
  await db.destroy();
}

test();
