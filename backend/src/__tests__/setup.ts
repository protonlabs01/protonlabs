import { config } from 'dotenv';
import path from 'path';

// Set NODE_ENV first
process.env.NODE_ENV = 'test';

// Load .env.test explicitly
config({ path: path.resolve(__dirname, '../../.env.test') });
