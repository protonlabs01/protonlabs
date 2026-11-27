# Development Guide

## Quick Start Checklist

After cloning the repository for the first time:

- [ ] Install Node.js 20+
- [ ] Install PostgreSQL 15+
- [ ] Run `npm install`
- [ ] Copy `.env.example` files and configure
- [ ] Create database: `createdb protonlabs_dev`
- [ ] Run migrations: `npm run migrate:latest --workspace=backend`
- [ ] Start dev servers: `npm run dev`
- [ ] Visit http://localhost:5173

## Development Workflow

### 1. Working on a new feature

1. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes

3. Run tests and type checking:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   ```

4. Commit your changes:
   ```bash
   git add .
   git commit -m "feat: your feature description"
   ```

5. Push and create PR:
   ```bash
   git push origin feature/your-feature-name
   ```

### 2. Database changes

When adding new tables or modifying schema:

1. Create a new migration file in `backend/src/db/migrations/`
   - Name it with incrementing number: `00X_description.ts`

2. Implement `up` and `down` functions using Kysely schema builder

3. Update type definitions in `backend/src/db/types.ts`

4. Run the migration:
   ```bash
   npm run migrate:latest --workspace=backend
   ```

5. Test rollback works:
   ```bash
   npm run migrate:rollback --workspace=backend
   npm run migrate:latest --workspace=backend
   ```

### 3. Adding API endpoints

1. Create route handler in `backend/src/routes/`
2. Add validation schemas using Zod
3. Register route in `backend/src/app.ts`
4. Write integration tests in `backend/src/__tests__/`
5. Update API documentation

### 4. Adding frontend features

1. Create components in `frontend/src/components/`
2. Add routing in `frontend/src/App.tsx`
3. Create API client functions in `frontend/src/api/`
4. Write component tests in `frontend/src/__tests__/`
5. Update styling as needed

## Code Style

### Backend

- Use functional programming patterns where possible
- Async/await over promises
- Named exports over default exports
- Type everything - avoid `any`
- Keep functions small and focused

Example:
```typescript
// Good
export async function getCustomerById(id: number): Promise<Customer | null> {
  return await db
    .selectFrom('customers')
    .where('id', '=', id)
    .selectAll()
    .executeTakeFirst();
}

// Avoid
export default async function getCustomer(id: any) {
  // implementation
}
```

### Frontend

- Functional components with hooks
- Props interfaces for all components
- Keep components focused on single responsibility
- Use TypeScript strictly
- Organize by feature, not by type

Example:
```typescript
interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: number) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  // implementation
}
```

## Testing Guidelines

### Backend Tests

Write integration tests that hit real HTTP endpoints with a test database:

```typescript
describe('POST /api/v1/products', () => {
  it('creates a product with valid data', async () => {
    const response = await request(app)
      .post('/api/v1/products')
      .send({
        name: 'Test Product',
        hsn_code: '12345678',
        // ... other fields
      });
    
    expect(response.status).toBe(201);
    expect(response.body.product.name).toBe('Test Product');
  });
});
```

### Frontend Tests

Test components from the user's perspective:

```typescript
describe('ProductCard', () => {
  it('displays product information', () => {
    const product = { name: 'Test Product', price: 100 };
    render(<ProductCard product={product} onAddToCart={vi.fn()} />);
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('₹100')).toBeInTheDocument();
  });
});
```

## Common Tasks

### Reset database

```bash
dropdb protonlabs_dev
createdb protonlabs_dev
npm run migrate:latest --workspace=backend
```

### Seed test data

(Will be added in future tickets - seed scripts for products, customers, etc.)

### Check database schema

```bash
psql protonlabs_dev
\dt  # List tables
\d users  # Describe users table
```

### Debug backend

Add breakpoints or console.log in `backend/src/` and run:
```bash
npm run dev:backend
```

Logs will appear in terminal.

### Debug frontend

Use browser DevTools. React DevTools extension recommended.

## Environment Variables Reference

### Backend Required Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=protonlabs_dev
DB_USER=postgres
DB_PASSWORD=your-password

# JWT (generate secure random strings)
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
```

### Backend Optional Variables

```env
# Server
PORT=3000
NODE_ENV=development

# AWS S3 (for file uploads - configure when implementing product images)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET_PRODUCTS=protonlabs-products
S3_BUCKET_DOCUMENTS=protonlabs-documents
S3_BUCKET_UPLOADS=protonlabs-uploads

# Razorpay (for payments - configure when implementing checkout)
RAZORPAY_KEY_ID=your-key-id
RAZORPAY_KEY_SECRET=your-secret

# Email (AWS SES - configure when implementing notifications)
EMAIL_FROM=noreply@protonlabs.com
EMAIL_REGION=us-east-1
ADMIN_EMAIL=admin@protonlabs.com
```

## Debugging Tips

### Backend not starting

1. Check PostgreSQL is running: `pg_isready`
2. Check env variables are set correctly
3. Check port 3000 is available: `lsof -i :3000`
4. Check logs for specific error

### Frontend not connecting to backend

1. Check backend is running on port 3000
2. Check Vite proxy configuration in `frontend/vite.config.ts`
3. Check CORS settings in `backend/src/app.ts`
4. Check browser console for CORS errors

### Tests failing

1. Ensure test database exists: `createdb protonlabs_test`
2. Run migrations on test DB with NODE_ENV=test
3. Check test isolation - tests should not depend on each other
4. Clear any stale data between test runs

### Type errors

1. Run `npm run typecheck` to see all errors
2. Ensure types are imported from correct location
3. Check `tsconfig.json` configuration
4. Regenerate types if database schema changed

## Performance Tips

- Use database indexes for frequently queried columns
- Paginate large result sets
- Use React.memo for expensive components
- Lazy load routes in frontend
- Optimize images before uploading
- Use connection pooling (already configured)

## Security Reminders

- Never commit `.env` files
- Never log sensitive data (passwords, tokens)
- Validate all user input
- Use parameterized queries (Kysely does this)
- Keep dependencies updated
- Use HTTPS in production
- Set secure HTTP headers (Helmet does this)

## Getting Help

- Check existing documentation in `docs/`
- Review `SPEC.md` for feature requirements
- Check `GLOSSARY.md` for domain terminology
- Look at similar implemented features
- Search GitHub issues
