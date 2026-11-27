import 'dotenv/config';
import { closeDatabaseConnection } from './connection.js';
import { migrateDown } from './migrator.js';

async function main() {
  console.log('Rolling back last migration...');
  await migrateDown();
  console.log('Rollback complete');
  await closeDatabaseConnection();
}

main().catch((error) => {
  console.error('Rollback failed:', error);
  process.exit(1);
});
