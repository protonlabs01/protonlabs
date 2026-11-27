import 'dotenv/config';
import { app } from './app.js';
import { checkDatabaseConnection } from './db/connection.js';

const PORT = process.env.PORT || 3000;

async function startServer() {
  // Check database connection before starting server
  const dbConnected = await checkDatabaseConnection();

  if (!dbConnected) {
    console.error('Failed to connect to database. Please ensure PostgreSQL is running and configured correctly.');
    process.exit(1);
  }

  console.log('Database connected successfully');

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Health check available at http://localhost:${PORT}/health`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
