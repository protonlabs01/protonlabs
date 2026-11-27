import { config } from 'dotenv';
config();

import { db } from '../db/connection.js';
import { hashPassword } from '../utils/password.js';

async function seedAdmin() {
  console.log('DB_USER:', process.env.DB_USER);
  console.log('DB_NAME:', process.env.DB_NAME);

  try {
    const existingAdmin = await db
      .selectFrom('users')
      .where('email', '=', 'admin@protonlabs.com')
      .selectAll()
      .executeTakeFirst();

    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    const passwordHash = await hashPassword('admin123');

    await db
      .insertInto('users')
      .values({
        email: 'admin@protonlabs.com',
        password_hash: passwordHash,
        role: 'admin',
        is_active: true,
      })
      .execute();

    console.log('Admin user created successfully');
    console.log('Email: admin@protonlabs.com');
    console.log('Password: admin123');
  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    await db.destroy();
  }
}

seedAdmin();
