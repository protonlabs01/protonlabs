# ProtonLabs E-commerce Platform

B2B chemical supply platform for labs and hospitals with credit management, GST-compliant invoicing, and comprehensive order management.

## Tech Stack

- **Backend:** Node.js + TypeScript + Express
- **Frontend:** React + TypeScript + Vite
- **Database:** PostgreSQL with Kysely query builder
- **Testing:** Vitest + Supertest
- **CI/CD:** GitHub Actions

## Project Structure

```
protonlabs/
├── backend/           # Node.js/Express API server
│   ├── src/
│   │   ├── db/       # Database connection, migrations, types
│   │   ├── __tests__/# API integration tests
│   │   ├── app.ts    # Express app setup
│   │   └── index.ts  # Server entry point
│   └── package.json
├── frontend/          # React application
│   ├── src/
│   │   ├── App.tsx   # Main app component
│   │   └── main.tsx  # App entry point
│   └── package.json
└── package.json       # Root workspace config
```

## Prerequisites

- **Node.js** 20+ (LTS recommended)
- **PostgreSQL** 15+
- **npm** 9+

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/protonlabs01/protonlabs.git
cd protonlabs
```

### 2. Install dependencies

```bash
npm install
```

This will install dependencies for both backend and frontend using npm workspaces.

### 3. Set up environment variables

**Backend:**
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and configure your database connection:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=protonlabs_dev
DB_USER=postgres
DB_PASSWORD=your-password
```

**Frontend:**
```bash
cp frontend/.env.example frontend/.env
```

### 4. Create PostgreSQL database

```bash
createdb protonlabs_dev
```

Or using psql:
```sql
CREATE DATABASE protonlabs_dev;
```

### 5. Run database migrations

```bash
npm run migrate:latest --workspace=backend
```

This creates all database tables (users, customers, products, orders, invoices, etc.).

### 6. Start development servers

**Option 1: Start both servers together**
```bash
npm run dev
```

**Option 2: Start separately**

Backend (runs on http://localhost:3000):
```bash
npm run dev:backend
```

Frontend (runs on http://localhost:5173):
```bash
npm run dev:frontend
```

### 7. Verify setup

- **Backend health check:** http://localhost:3000/health
- **Frontend:** http://localhost:5173

You should see the homepage displaying backend health status.

## Development

### Running tests

**All tests:**
```bash
npm test
```

**Backend tests only:**
```bash
npm run test --workspace=backend
```

**Frontend tests only:**
```bash
npm run test --workspace=frontend
```

**Watch mode (backend):**
```bash
npm run test:watch --workspace=backend
```

### Linting and type checking

**Lint all:**
```bash
npm run lint
```

**Type check all:**
```bash
npm run typecheck
```

**Fix linting issues:**
```bash
npm run lint --workspace=backend -- --fix
npm run lint --workspace=frontend -- --fix
```

### Database migrations

**Run latest migrations:**
```bash
npm run migrate:latest --workspace=backend
```

**Rollback last migration:**
```bash
npm run migrate:rollback --workspace=backend
```

**Create new migration:**

Create a new file in `backend/src/db/migrations/` following the naming pattern:
```
00X_migration_name.ts
```

Export `up` and `down` functions using Kysely schema builder.

## Project Configuration

### Database Schema

The database schema includes:

- **users** - Customer and admin users
- **customers** - Organization details, GSTIN, credit configuration
- **addresses** - Billing and shipping addresses
- **categories** - Two-level product categorization
- **products** - Product catalog with HSN codes, pricing, stock
- **inventory_receipts** - Batch tracking when stock is received
- **quotes** - Price quotes with line items
- **orders** - Customer orders with payment and shipping info
- **order_items** - Line items for orders
- **invoices** - GST-compliant invoices
- **payments** - Payment records against invoices
- **favorites** - Customer product wishlists
- **system_config** - Application configuration

See `backend/src/db/types.ts` for full type definitions.

### Environment Variables

**Backend** (`backend/.env`):
- Database connection (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD)
- JWT secrets (JWT_SECRET, JWT_REFRESH_SECRET)
- AWS S3 configuration for file uploads
- Razorpay API keys
- Email service configuration (AWS SES)

**Frontend** (`frontend/.env`):
- VITE_API_URL - Backend API URL for production builds

### Port Configuration

Default ports:
- **Backend:** 3000
- **Frontend:** 5173

Change backend port in `backend/.env`:
```env
PORT=3000
```

Change frontend port in `frontend/vite.config.ts`:
```ts
server: { port: 5173 }
```

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and pull request:

1. **Backend checks:**
   - Linting (ESLint)
   - Type checking (TypeScript)
   - Tests (Vitest + Supertest)

2. **Frontend checks:**
   - Linting (ESLint)
   - Type checking (TypeScript)
   - Tests (Vitest + React Testing Library)
   - Build verification

PostgreSQL service is automatically provisioned for integration tests.

## Troubleshooting

### Database connection fails

1. Ensure PostgreSQL is running:
   ```bash
   pg_isready
   ```

2. Check connection details in `backend/.env`

3. Test connection manually:
   ```bash
   psql -h localhost -U postgres -d protonlabs_dev
   ```

### Port already in use

If port 3000 or 5173 is already in use, either:
- Stop the process using the port
- Change the port in configuration (see Port Configuration above)

### Dependencies installation fails

Clear npm cache and reinstall:
```bash
rm -rf node_modules backend/node_modules frontend/node_modules
rm package-lock.json
npm install
```

### Migration fails

1. Check database exists:
   ```sql
   \l
   ```

2. Ensure migrations haven't been run already:
   ```sql
   SELECT * FROM kysely_migration;
   ```

3. If needed, manually drop and recreate database:
   ```bash
   dropdb protonlabs_dev
   createdb protonlabs_dev
   npm run migrate:latest --workspace=backend
   ```

## Next Steps

After foundation setup:

1. **Issue #4** - User Authentication System
2. **Issue #5** - Product Catalog
3. **Issue #6** - Shopping Cart
4. And continue through the ticket sequence...

See `TICKETS_SUMMARY.md` for the complete implementation roadmap.

## Documentation

- `GLOSSARY.md` - Domain terminology
- `SPEC.md` - Detailed technical specification
- `PROJECT_OVERVIEW.md` - High-level business requirements
- `docs/adr/` - Architectural decision records

## License

Private - ProtonLabs

## Support

For issues or questions, refer to project documentation or contact the development team.

<!-- Test deployment trigger -->
<!-- Deployment test with SSH fix -->
