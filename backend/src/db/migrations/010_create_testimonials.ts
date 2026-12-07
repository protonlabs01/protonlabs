import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Create testimonials table
  await db.schema
    .createTable('testimonials')
    .addColumn('id', 'serial', (col) => col.primaryKey())
    .addColumn('customer_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('company_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('role', 'varchar(255)') // e.g., "Lab Manager", "Purchase Head"
    .addColumn('testimonial_text', 'text', (col) => col.notNull())
    .addColumn('rating', 'integer', (col) => col.notNull().defaultTo(5)) // 1-5 stars
    .addColumn('photo_url', 'varchar(500)') // Customer photo (optional)
    .addColumn('is_featured', 'boolean', (col) => col.notNull().defaultTo(false)) // Show on homepage
    .addColumn('is_active', 'boolean', (col) => col.notNull().defaultTo(true)) // Admin can hide
    .addColumn('display_order', 'integer', (col) => col.notNull().defaultTo(0)) // Manual ordering
    .addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
    .addColumn('updated_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
    .execute();

  // Create index for active testimonials
  await db.schema
    .createIndex('testimonials_active_idx')
    .on('testimonials')
    .column('is_active')
    .execute();

  // Create index for featured testimonials
  await db.schema
    .createIndex('testimonials_featured_idx')
    .on('testimonials')
    .columns(['is_featured', 'is_active'])
    .execute();

  console.log('Created testimonials table');
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('testimonials').execute();
  console.log('Dropped testimonials table');
}
