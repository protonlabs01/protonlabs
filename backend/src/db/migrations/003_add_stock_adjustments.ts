import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Create Stock Adjustments table
  await db.schema
    .createTable('stock_adjustments')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('product_id', 'integer', (col) => col.notNull().references('products.id').onDelete('cascade'))
    .addColumn('quantity_change', 'integer', (col) => col.notNull()) // positive for increase, negative for decrease
    .addColumn('reason', 'text', (col) => col.notNull())
    .addColumn('notes', 'text')
    .addColumn('created_by', 'integer', (col) => col.notNull().references('users.id'))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_stock_adjustments_product')
    .on('stock_adjustments')
    .column('product_id')
    .execute();

  await db.schema
    .createIndex('idx_stock_adjustments_created_at')
    .on('stock_adjustments')
    .column('created_at')
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('stock_adjustments').execute();
}
