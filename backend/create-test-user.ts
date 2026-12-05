import { db } from './src/db/connection.js';
import bcrypt from 'bcrypt';

async function createTestAccount() {
  try {
    console.log('Creating test account...');

    // Hash the password
    const passwordHash = await bcrypt.hash('password123', 12);

    // Create or update user
    const user = await db
      .insertInto('users')
      .values({
        email: 'test@protonlabs.com',
        password_hash: passwordHash,
        role: 'customer',
        is_active: true,
      })
      .returningAll()
      .onConflict((oc) =>
        oc.column('email').doUpdateSet({
          password_hash: passwordHash,
          is_active: true,
        })
      )
      .executeTakeFirstOrThrow();

    console.log('✓ User created:', user.email);

    // Create or update customer
    const customer = await db
      .insertInto('customers')
      .values({
        organization_name: 'Test Hospital',
        contact_person_name: 'Test User',
        email: 'test@protonlabs.com',
        phone: '9876543210',
        gstin: '29ABCDE1234F1Z5',
        billing_address: {
          line1: '123 Test Street',
          line2: 'Medical District',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
        },
        has_credit: true,
      })
      .returningAll()
      .onConflict((oc) =>
        oc.column('gstin').doUpdateSet({
          has_credit: true,
          organization_name: 'Test Hospital',
          contact_person_name: 'Test User',
          phone: '9876543210',
        })
      )
      .executeTakeFirstOrThrow();

    // Link user to customer
    await db
      .updateTable('users')
      .set({ customer_id: customer.id })
      .where('id', '=', user.id)
      .execute();

    console.log('✓ Customer created:', customer.organization_name);

    // Try to create credit account if table exists
    try {
      const creditAccount = await db
        .insertInto('credit_accounts')
        .values({
          customer_id: customer.id,
          credit_limit: 50000.0,
          available_credit: 50000.0,
          outstanding_balance: 0.0,
          payment_terms: 'net_30',
        })
        .returningAll()
        .onConflict((oc) =>
          oc.column('customer_id').doUpdateSet({
            credit_limit: 50000.0,
            available_credit: 50000.0,
            outstanding_balance: 0.0,
            payment_terms: 'net_30',
          })
        )
        .executeTakeFirstOrThrow();

      console.log('✓ Credit account created: ₹' + creditAccount.credit_limit);
    } catch (error: any) {
      if (error.code === '42P01') {
        console.log('⚠ Credit accounts table does not exist yet (will use customer.credit_limit)');
      } else {
        throw error;
      }
    }

    console.log('\n✅ Test account created successfully!');
    console.log('\nLogin credentials:');
    console.log('  Email: test@protonlabs.com');
    console.log('  Password: password123');
    console.log('\nAccount details:');
    console.log('  Organization: Test Hospital');
    console.log('  Has Credit: Yes');
    console.log('\nYou can now log in at: http://localhost:5173/login');

    process.exit(0);
  } catch (error) {
    console.error('Error creating test account:', error);
    process.exit(1);
  }
}

createTestAccount();
