import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Add customer_id column to payments table
  await db.schema
    .alterTable('payments')
    .addColumn('customer_id', 'integer', (col) =>
      col.references('customers.id').onDelete('restrict').notNull()
    )
    .execute();

  // Create index on customer_id for faster lookups
  await db.schema
    .createIndex('payments_customer_id_idx')
    .on('payments')
    .column('customer_id')
    .execute();

  // Make recorded_by nullable (not all payments may have a recorded_by user)
  await sql`ALTER TABLE payments ALTER COLUMN recorded_by DROP NOT NULL`.execute(db);
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropIndex('payments_customer_id_idx').execute();
  await db.schema
    .alterTable('payments')
    .dropColumn('customer_id')
    .execute();
}
