import { Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // Enable pg_trgm extension for fuzzy matching
  await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`.execute(db);

  // Add tsvector column for full-text search
  await db.schema
    .alterTable('products')
    .addColumn('search_vector', sql`tsvector`)
    .execute();

  // Create function to update search vector
  await sql`
    CREATE OR REPLACE FUNCTION products_search_vector_update() RETURNS trigger AS $$
    BEGIN
      NEW.search_vector :=
        setweight(to_tsvector('english', coalesce(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.hsn_code, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(NEW.manufacturer, '')), 'C') ||
        setweight(to_tsvector('english', coalesce(NEW.description, '')), 'D');
      RETURN NEW;
    END
    $$ LANGUAGE plpgsql;
  `.execute(db);

  // Create trigger to auto-update search vector
  await sql`
    CREATE TRIGGER products_search_vector_trigger
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION products_search_vector_update();
  `.execute(db);

  // Update existing rows
  await sql`
    UPDATE products SET search_vector =
      setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
      setweight(to_tsvector('english', coalesce(hsn_code, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(manufacturer, '')), 'C') ||
      setweight(to_tsvector('english', coalesce(description, '')), 'D')
  `.execute(db);

  // Create GIN index for fast full-text search
  await sql`CREATE INDEX idx_products_search_vector ON products USING GIN(search_vector)`.execute(db);

  // Create GIN index for fuzzy matching on name
  await sql`CREATE INDEX idx_products_name_trgm ON products USING GIN(name gin_trgm_ops)`.execute(db);
}

export async function down(db: Kysely<any>): Promise<void> {
  await sql`DROP INDEX IF EXISTS idx_products_name_trgm`.execute(db);
  await sql`DROP INDEX IF EXISTS idx_products_search_vector`.execute(db);
  await sql`DROP TRIGGER IF EXISTS products_search_vector_trigger ON products`.execute(db);
  await sql`DROP FUNCTION IF EXISTS products_search_vector_update()`.execute(db);

  await db.schema
    .alterTable('products')
    .dropColumn('search_vector')
    .execute();

  await sql`DROP EXTENSION IF EXISTS pg_trgm`.execute(db);
}
