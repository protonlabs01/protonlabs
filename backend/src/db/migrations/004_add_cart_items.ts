import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Create cart_items table
  await db.schema
    .createTable('cart_items')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('user_id', 'integer', (col) =>
      col.notNull().references('users.id').onDelete('cascade')
    )
    .addColumn('product_id', 'integer', (col) =>
      col.notNull().references('products.id').onDelete('cascade')
    )
    .addColumn('quantity', 'integer', (col) => col.notNull())
    .addColumn('created_at', 'timestamp', (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .addColumn('updated_at', 'timestamp', (col) =>
      col.defaultTo(sql`CURRENT_TIMESTAMP`).notNull()
    )
    .execute();

  // Create unique index to prevent duplicate cart items for same user/product
  await db.schema
    .createIndex('cart_items_user_product_unique_idx')
    .on('cart_items')
    .columns(['user_id', 'product_id'])
    .unique()
    .execute();

  // Create index for user_id lookups
  await db.schema
    .createIndex('cart_items_user_id_idx')
    .on('cart_items')
    .column('user_id')
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('cart_items').execute();
}
