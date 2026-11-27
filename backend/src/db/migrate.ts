import 'dotenv/config';
import { closeDatabaseConnection } from './connection.js';
import { migrateToLatest } from './migrator.js';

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
