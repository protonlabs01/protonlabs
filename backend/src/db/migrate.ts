import { config } from 'dotenv';
import { closeDatabaseConnection } from './connection.js';
import { migrateToLatest } from './migrator.js';

// Load env file based on NODE_ENV
const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
config({ path: envFile });

async function main() {
  console.log('Running migrations...');
  await migrateToLatest();
  console.log('Migrations complete');
  await closeDatabaseConnection();
}

main().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
