import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Create Users table
  await db.schema
    .createTable('users')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('customer_id', 'integer')
    .addColumn('email', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('password_hash', 'varchar(255)', (col) => col.notNull())
    .addColumn('role', 'varchar(20)', (col) => col.notNull())
    .addColumn('is_active', 'boolean', (col) => col.notNull().defaultTo(true))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_users_email')
    .on('users')
    .column('email')
    .execute();

  // Create Customers table
  await db.schema
    .createTable('customers')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('organization_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('contact_person_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('email', 'varchar(255)', (col) => col.notNull())
    .addColumn('phone', 'varchar(20)', (col) => col.notNull())
    .addColumn('gstin', 'varchar(15)', (col) => col.notNull().unique())
    .addColumn('billing_address', 'jsonb', (col) => col.notNull())
    .addColumn('has_credit', 'boolean', (col) => col.notNull().defaultTo(false))
    .addColumn('credit_limit', sql`decimal(12,2)`)
    .addColumn('payment_terms', 'varchar(10)')
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_customers_gstin')
    .on('customers')
    .column('gstin')
    .execute();

  // Add foreign key from users to customers
  await db.schema
    .alterTable('users')
    .addForeignKeyConstraint('fk_users_customer', ['customer_id'], 'customers', ['id'])
    .onDelete('set null')
    .execute();

  // Create Addresses table
  await db.schema
    .createTable('addresses')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('customer_id', 'integer', (col) => col.notNull().references('customers.id').onDelete('cascade'))
    .addColumn('type', 'varchar(10)', (col) => col.notNull())
    .addColumn('contact_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('phone', 'varchar(20)', (col) => col.notNull())
    .addColumn('address_line_1', 'varchar(255)', (col) => col.notNull())
    .addColumn('address_line_2', 'varchar(255)')
    .addColumn('city', 'varchar(100)', (col) => col.notNull())
    .addColumn('state', 'varchar(100)', (col) => col.notNull())
    .addColumn('postal_code', 'varchar(10)', (col) => col.notNull())
    .addColumn('country', 'varchar(100)', (col) => col.notNull())
    .addColumn('is_default', 'boolean', (col) => col.notNull().defaultTo(false))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_addresses_customer')
    .on('addresses')
    .column('customer_id')
    .execute();

  // Create Categories table
  await db.schema
    .createTable('categories')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('slug', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('parent_id', 'integer')
    .addColumn('display_order', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .alterTable('categories')
    .addForeignKeyConstraint('fk_categories_parent', ['parent_id'], 'categories', ['id'])
    .onDelete('set null')
    .execute();

  await db.schema
    .createIndex('idx_categories_slug')
    .on('categories')
    .column('slug')
    .execute();

  // Create Products table
  await db.schema
    .createTable('products')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('sku', 'varchar(100)', (col) => col.notNull().unique())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('description', 'text', (col) => col.notNull())
    .addColumn('hsn_code', 'varchar(20)', (col) => col.notNull())
    .addColumn('manufacturer', 'varchar(255)', (col) => col.notNull())
    .addColumn('pack_size', 'varchar(50)', (col) => col.notNull())
    .addColumn('unit_of_measure', 'varchar(20)', (col) => col.notNull())
    .addColumn('base_price', sql`decimal(10,2)`, (col) => col.notNull())
    .addColumn('gst_rate', sql`decimal(5,2)`, (col) => col.notNull())
    .addColumn('category_id', 'integer', (col) => col.notNull().references('categories.id').onDelete('restrict'))
    .addColumn('image_url', 'varchar(500)')
    .addColumn('specifications', 'text')
    .addColumn('stock_quantity', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('low_stock_threshold', 'integer', (col) => col.notNull().defaultTo(10))
    .addColumn('is_active', 'boolean', (col) => col.notNull().defaultTo(true))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_products_sku')
    .on('products')
    .column('sku')
    .execute();

  await db.schema
    .createIndex('idx_products_hsn')
    .on('products')
    .column('hsn_code')
    .execute();

  await db.schema
    .createIndex('idx_products_manufacturer')
    .on('products')
    .column('manufacturer')
    .execute();

  await db.schema
    .createIndex('idx_products_category')
    .on('products')
    .column('category_id')
    .execute();

  // Create Inventory Receipts table
  await db.schema
    .createTable('inventory_receipts')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('product_id', 'integer', (col) => col.notNull().references('products.id').onDelete('cascade'))
    .addColumn('batch_number', 'varchar(100)', (col) => col.notNull())
    .addColumn('expiry_date', 'date')
    .addColumn('supplier_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('quantity_received', 'integer', (col) => col.notNull())
    .addColumn('received_date', 'date', (col) => col.notNull())
    .addColumn('notes', 'text')
    .addColumn('created_by', 'integer', (col) => col.notNull().references('users.id'))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  // Create Quotes table
  await db.schema
    .createTable('quotes')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('quote_number', 'varchar(50)', (col) => col.notNull().unique())
    .addColumn('customer_id', 'integer', (col) => col.notNull().references('customers.id').onDelete('restrict'))
    .addColumn('subtotal', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('gst_amount', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('total', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('validity_days', 'integer', (col) => col.notNull().defaultTo(15))
    .addColumn('issued_date', 'date', (col) => col.notNull())
    .addColumn('expires_at', 'date', (col) => col.notNull())
    .addColumn('status', 'varchar(20)', (col) => col.notNull().defaultTo('pending'))
    .addColumn('accepted_at', 'timestamptz')
    .addColumn('notes', 'text')
    .addColumn('created_by', 'integer', (col) => col.notNull().references('users.id'))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_quotes_customer')
    .on('quotes')
    .column('customer_id')
    .execute();

  // Create Quote Items table
  await db.schema
    .createTable('quote_items')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('quote_id', 'integer', (col) => col.notNull().references('quotes.id').onDelete('cascade'))
    .addColumn('product_id', 'integer', (col) => col.notNull().references('products.id'))
    .addColumn('product_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('hsn_code', 'varchar(20)', (col) => col.notNull())
    .addColumn('pack_size', 'varchar(50)', (col) => col.notNull())
    .addColumn('quantity', 'integer', (col) => col.notNull())
    .addColumn('unit_price', sql`decimal(10,2)`, (col) => col.notNull())
    .addColumn('gst_rate', sql`decimal(5,2)`, (col) => col.notNull())
    .addColumn('line_total', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  // Create Orders table
  await db.schema
    .createTable('orders')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('order_number', 'varchar(50)', (col) => col.notNull().unique())
    .addColumn('customer_id', 'integer', (col) => col.notNull().references('customers.id').onDelete('restrict'))
    .addColumn('user_id', 'integer', (col) => col.notNull().references('users.id'))
    .addColumn('quote_id', 'integer', (col) => col.references('quotes.id'))
    .addColumn('shipping_address', 'jsonb', (col) => col.notNull())
    .addColumn('payment_type', 'varchar(20)', (col) => col.notNull())
    .addColumn('payment_status', 'varchar(20)', (col) => col.notNull().defaultTo('pending'))
    .addColumn('razorpay_order_id', 'varchar(100)')
    .addColumn('razorpay_payment_id', 'varchar(100)')
    .addColumn('bank_transfer_proof_url', 'varchar(500)')
    .addColumn('subtotal', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('gst_amount', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('shipping_charge', sql`decimal(10,2)`, (col) => col.notNull())
    .addColumn('total', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('status', 'varchar(30)', (col) => col.notNull().defaultTo('pending'))
    .addColumn('tracking_number', 'varchar(100)')
    .addColumn('shipped_at', 'timestamptz')
    .addColumn('delivered_at', 'timestamptz')
    .addColumn('cancelled_at', 'timestamptz')
    .addColumn('cancellation_reason', 'text')
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_orders_customer')
    .on('orders')
    .column('customer_id')
    .execute();

  await db.schema
    .createIndex('idx_orders_status')
    .on('orders')
    .column('status')
    .execute();

  await db.schema
    .createIndex('idx_orders_created_at')
    .on('orders')
    .column('created_at')
    .execute();

  // Create Order Items table
  await db.schema
    .createTable('order_items')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('order_id', 'integer', (col) => col.notNull().references('orders.id').onDelete('cascade'))
    .addColumn('product_id', 'integer', (col) => col.notNull().references('products.id'))
    .addColumn('product_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('sku', 'varchar(100)', (col) => col.notNull())
    .addColumn('hsn_code', 'varchar(20)', (col) => col.notNull())
    .addColumn('pack_size', 'varchar(50)', (col) => col.notNull())
    .addColumn('quantity', 'integer', (col) => col.notNull())
    .addColumn('unit_price', sql`decimal(10,2)`, (col) => col.notNull())
    .addColumn('gst_rate', sql`decimal(5,2)`, (col) => col.notNull())
    .addColumn('line_total', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  // Create Invoices table
  await db.schema
    .createTable('invoices')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('invoice_number', 'varchar(50)', (col) => col.notNull().unique())
    .addColumn('order_id', 'integer', (col) => col.notNull().unique().references('orders.id').onDelete('restrict'))
    .addColumn('customer_id', 'integer', (col) => col.notNull().references('customers.id').onDelete('restrict'))
    .addColumn('invoice_date', 'date', (col) => col.notNull())
    .addColumn('due_date', 'date', (col) => col.notNull())
    .addColumn('subtotal', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('cgst_amount', sql`decimal(12,2)`)
    .addColumn('sgst_amount', sql`decimal(12,2)`)
    .addColumn('igst_amount', sql`decimal(12,2)`)
    .addColumn('total', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('payment_status', 'varchar(20)', (col) => col.notNull().defaultTo('unpaid'))
    .addColumn('paid_at', 'timestamptz')
    .addColumn('pdf_url', 'varchar(500)')
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_invoices_customer')
    .on('invoices')
    .column('customer_id')
    .execute();

  await db.schema
    .createIndex('idx_invoices_due_date')
    .on('invoices')
    .column('due_date')
    .execute();

  await db.schema
    .createIndex('idx_invoices_payment_status')
    .on('invoices')
    .column('payment_status')
    .execute();

  // Create Payments table
  await db.schema
    .createTable('payments')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('invoice_id', 'integer', (col) => col.notNull().references('invoices.id').onDelete('restrict'))
    .addColumn('amount', sql`decimal(12,2)`, (col) => col.notNull())
    .addColumn('payment_date', 'date', (col) => col.notNull())
    .addColumn('payment_method', 'varchar(20)', (col) => col.notNull())
    .addColumn('reference_number', 'varchar(100)')
    .addColumn('notes', 'text')
    .addColumn('recorded_by', 'integer', (col) => col.notNull().references('users.id'))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  // Create Favorites table
  await db.schema
    .createTable('favorites')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('customer_id', 'integer', (col) => col.notNull().references('customers.id').onDelete('cascade'))
    .addColumn('product_id', 'integer', (col) => col.notNull().references('products.id').onDelete('cascade'))
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_favorites_customer_product')
    .unique()
    .on('favorites')
    .columns(['customer_id', 'product_id'])
    .execute();

  // Create System Config table
  await db.schema
    .createTable('system_config')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('key', 'varchar(100)', (col) => col.notNull().unique())
    .addColumn('value', 'jsonb', (col) => col.notNull())
    .addColumn('updated_by', 'integer', (col) => col.references('users.id'))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
    .execute();

  await db.schema
    .createIndex('idx_system_config_key')
    .on('system_config')
    .column('key')
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('system_config').ifExists().execute();
  await db.schema.dropTable('favorites').ifExists().execute();
  await db.schema.dropTable('payments').ifExists().execute();
  await db.schema.dropTable('invoices').ifExists().execute();
  await db.schema.dropTable('order_items').ifExists().execute();
  await db.schema.dropTable('orders').ifExists().execute();
  await db.schema.dropTable('quote_items').ifExists().execute();
  await db.schema.dropTable('quotes').ifExists().execute();
  await db.schema.dropTable('inventory_receipts').ifExists().execute();
  await db.schema.dropTable('products').ifExists().execute();
  await db.schema.dropTable('categories').ifExists().execute();
  await db.schema.dropTable('addresses').ifExists().execute();
  await db.schema.dropTable('users').ifExists().execute();
  await db.schema.dropTable('customers').ifExists().execute();
}
