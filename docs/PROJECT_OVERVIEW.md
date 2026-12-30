# Chemical E-commerce Platform - Project Overview

**Business:** B2B chemical supply for labs and hospitals  
**Scale:** 1000 products at launch, 2000 by year-end, ~100 customers year 1  
**Tech Stack:** Node.js/TypeScript + React + PostgreSQL + AWS + Razorpay

---

## Core Value Proposition

Professional e-commerce platform for institutional buyers (labs, hospitals, research facilities) to:
- Browse and order chemical products, lab reagents, diagnostic kits, PPE
- Manage credit accounts with flexible payment terms
- Track orders and invoices
- Reorder frequently-used products quickly

Admin can:
- Manage product catalog and inventory
- Create quotes for customers
- Approve credit and monitor customer accounts
- Generate GST-compliant invoices
- Track payments and outstanding balances

---

## Key Business Rules

### Credit Management
- **Two payment types:** Credit accounts (Net 15/30/45/60 terms) and Pay-at-checkout (Razorpay + bank transfer)
- **Credit limit based on outstanding balance:** Total unpaid invoices vs. credit limit
- **Over-limit orders allowed with review:** Orders exceeding available credit are flagged for admin approval
- **Invoice generated on ship date:** Due date calculated from invoice date + payment terms
- **Payment frees up credit:** When invoice is paid, that amount becomes available credit again

### Product & Inventory
- **Simple stock count:** Total quantity per product, no batch-level tracking
- **Batch info recorded:** When inventory received (batch number, expiry, supplier) for traceability
- **FIFO managed operationally:** Warehouse picks oldest stock first
- **Pack sizes are separate SKUs:** 500g and 1kg of same chemical are distinct products
- **Two-level categories:** Main category > Subcategory, each product in one subcategory

### Orders & Quotes
- **Quote workflow:** Admin creates quotes, customers can view and convert to order (prices locked)
- **Order states:** Pending → Confirmed → Processing → Shipped → Delivered (or Cancelled)
- **Cancellation:** Allowed before ship date
- **Returns:** Damaged/wrong items only within 7 days, no returns on opened chemicals
- **Multi-user accounts:** Multiple users per organization, all can place orders (no approval workflow)

### GST Compliance
- **CGST/SGST for intra-state:** Split tax (e.g., 9% CGST + 9% SGST = 18%)
- **IGST for inter-state:** Single integrated tax (e.g., 18% IGST)
- **Rate per product:** Determined by HSN code
- **GSTIN required:** All customers must provide GSTIN during registration
- **Invoices auto-generated:** Sequential numbering, full GST breakdown, PDF download

---

## User Journeys

### Customer Journey - First Order
1. Self-register (org name, contact, email, phone, billing address, GSTIN)
2. Browse products (search by name/HSN/make, filter by category/manufacturer/stock)
3. Add to cart
4. Checkout - choose "Pay at Checkout" (no credit yet)
5. Pay via Razorpay (UPI/card/net banking) or select bank transfer
6. Order confirmed, receive email confirmation
7. Admin ships order, customer gets shipping notification with tracking
8. Invoice available in account for download

### Customer Journey - Credit Account
1. After registration, request credit from sales team
2. Admin reviews and approves credit limit + payment terms (e.g., Rs. 50,000, Net 30)
3. Customer places orders choosing "Credit" at checkout (no payment now)
4. Order ships, invoice generated with due date
5. Customer pays invoice before due date (bank transfer, proof uploaded)
6. Admin records payment, credit becomes available again
7. Repeat

### Customer Journey - Reorder
1. Login → "My Orders"
2. Find previous order → Click "Reorder"
3. Items added to cart, adjust quantities if needed
4. Checkout

### Admin Journey - New Quote
1. Customer calls/emails requesting quote for specific products
2. Admin creates quote in system (select customer, add products, set prices)
3. Set validity period (default 15 days)
4. Generate and email PDF quote to customer
5. Customer logs in, sees quote in account
6. Customer clicks "Accept Quote" → converted to order with locked prices
7. Order proceeds through normal fulfillment flow

### Admin Journey - Credit Management
1. Dashboard shows orders "Pending Credit Review" (over-limit orders)
2. Click order to see details (customer, amount, existing outstanding balance)
3. Check customer payment history and relationship
4. Decision:
   - Approve → order proceeds to fulfillment
   - Request payment → email customer, hold order
   - Cancel → refund (if paid) or notify customer
5. Track customer outstanding balance and payment aging

---

## Feature Breakdown

### Customer-Facing Website

**Product Discovery:**
- Homepage with featured products and categories
- Search bar (live search-as-you-type, fuzzy matching)
- Product listing pages (filterable by category, manufacturer, stock status, price)
- Product detail pages (image, description, HSN, make, pack size, price with/without GST, stock status)
- Sort options: Relevance, Price (low-high, high-low), Name (A-Z)

**Shopping:**
- Add to cart
- Cart page (adjust quantities, remove items)
- Favorites/Wishlist (save frequently-ordered products)
- Reorder from past orders
- Checkout (choose shipping address, payment method)
- Shipping charges (free above threshold, flat rate below)

**Account Management:**
- Registration and login
- Profile (view/edit org details, shipping addresses)
- Order history (view orders, track shipments, download invoices)
- View quotes (accept to convert to order)
- Credit account info (if applicable: credit limit, available credit, outstanding balance)

**Support:**
- FAQ page
- Contact form
- Phone number prominently displayed

### Admin Panel

**Dashboard:**
- Quick stats (orders today, revenue, low stock count, credit review needed)
- Recent orders
- Low stock alerts
- Orders needing credit review

**Product Management:**
- List products (search, filter, paginate)
- Add/edit/delete products
- Bulk upload (CSV import for new products)
- Bulk update (CSV for price/stock updates)
- Configure categories and subcategories

**Inventory:**
- Receive inventory form (record batch number, expiry, supplier, quantity, date received)
- Stock adjustments (add/remove stock with reason)
- Low stock threshold per product (default 10, configurable)
- Out of stock view

**Order Management:**
- List orders (filter by status, date, customer, payment type)
- Order detail (line items, customer info, payment status, shipping address)
- Update order status (Pending → Confirmed → Processing → Shipped → Delivered)
- Add tracking number when shipped
- Cancel orders (before ship date)
- Order export (CSV/Excel)

**Customer Management:**
- List customers (search, filter)
- Customer detail (org info, users, order history, credit info, payment history)
- Approve/adjust credit limit
- Set payment terms (Net 15/30/45/60)
- View outstanding balance and aging
- Customer analytics (total spend MTD/YTD/lifetime, order frequency, payment behavior)

**Quote Management:**
- Create quote (select customer, add products, set prices, validity period)
- List quotes (filter by status: pending, accepted, expired)
- Generate PDF
- View quote acceptance (which converted to orders)

**Invoice Management:**
- Auto-generated when order ships
- View invoice (PDF preview)
- Download invoice PDF
- Resend invoice email
- Record payment (date, amount, method, reference)
- Invoice aging report (due, overdue by 15/30/60 days)

**Analytics:**
- Sales reports (by period, by category, by customer)
- Credit risk dashboard (customers by outstanding balance, overdue invoices)
- Top products (by revenue, by quantity)
- Customer lifetime value
- Payment behavior trends

**Configuration:**
- Company details (name, address, GSTIN, authorized signatory, logo)
- Bank details (for invoices and bank transfer instructions)
- Shipping configuration (free shipping threshold, flat rate)
- Email templates
- Tax rates (maintain HSN to GST rate mapping)

---

## Technical Requirements

### Backend (Node.js/TypeScript)
- RESTful API
- Authentication (JWT for customers, session for admin)
- Authorization (customer vs admin roles)
- Razorpay payment gateway integration
- GST calculation engine (CGST/SGST vs IGST based on states)
- Invoice generation (PDF with GST format)
- Email service (transactional emails via SendGrid/AWS SES)
- CSV import/export
- Database migrations (track schema changes)

### Frontend (React)
- Responsive design (desktop-first, mobile-functional)
- Professional/clinical style (clean, white/light gray, blue/green accents)
- Component library (consider Chakra UI, Material UI, or Tailwind)
- State management (React Context or Redux for cart, user session)
- Form validation
- Search with debounce
- Image optimization and lazy loading
- PDF viewer (for invoices/quotes)
- File upload (payment proof for bank transfers)

### Database (PostgreSQL)
Schema includes:
- Users (login credentials, role)
- Customers (org details, GSTIN, credit config)
- Products (SKU, description, HSN, pricing, stock, category)
- Categories (parent-child relationship)
- Orders (header with customer, totals, status, timestamps)
- OrderItems (line items with product, quantity, price at time of order)
- Invoices (invoice number, date, due date, payment status, amounts)
- Payments (payment records linked to invoices)
- Quotes (header with validity, status)
- QuoteItems (line items for quotes)
- InventoryReceipts (batch info when stock received)
- Addresses (billing and shipping, linked to customers)

### Infrastructure (AWS)
- Hosting: EC2 or ECS (containerized) or App Runner
- Database: RDS PostgreSQL
- File storage: S3 (product images, invoices PDFs, payment proofs)
- CDN: CloudFront (for static assets and images)
- Email: SES (transactional emails)
- Monitoring: CloudWatch
- Backups: Automated RDS snapshots

---

## Email Notifications

**Customer Emails (Must-Have):**
- Order confirmation (order details, payment info)
- Order shipped (tracking number and link)
- Invoice available (PDF attached or link)

**Admin Emails (Must-Have):**
- New order received (order summary, link to admin panel)
- Credit review needed (customer name, order amount, over-limit amount)
- Low stock digest (daily email listing low-stock products)

**Nice-to-Have:**
- Registration welcome (customer)
- Payment reminder (customer, before due date)
- Overdue invoice alert (customer)
- Quote sent (customer)

---

## Design References

**Style:** Professional/Clinical - clean, trustworthy, easy to scan

**Visual Inspiration:**
- https://cynorlaboratories.net/
- https://chemicals.innovativus.tech/
- Amazon Business (for B2B e-commerce patterns)

**Key Design Elements:**
- White/light gray backgrounds
- Blue or green accent color (trustworthy for medical/lab industry)
- Clear typography (highly readable)
- Card-based product layouts
- Prominent search bar
- Clean data tables (for admin panel)
- Generous white space
- Mobile-responsive but desktop-optimized

---

## Success Criteria (Year 1)

**Launch Goals:**
- 1000 products in catalog
- 100 active customers
- System handles 500+ orders/month
- Zero invoice compliance issues (GST audit-ready)
- 95%+ uptime
- Admin can onboard new products in under 5 minutes
- Customers can complete order in under 3 minutes

**Growth Indicators:**
- Repeat order rate >60%
- Average order value Rs. 15,000+
- <5% order cancellation rate
- Credit accounts pay within terms (avg 32 days on Net 30)
- Zero credit write-offs

---

## Out of Scope (v1)

**Explicitly deferred to later:**
- Customer-initiated quote requests
- Order approval workflow (multi-user accounts)
- Partial payments on invoices
- Partial order fulfillment (split shipments)
- Returns processing (handle offline)
- Automated courier integration (Shiprocket, Delhivery)
- Batch-level inventory tracking
- Volume-based pricing / bulk discounts
- Minimum order quantities
- Recurring orders / auto-ship
- Live chat support
- Mobile native apps
- CRM integration
- Accounting software integration (beyond CSV export)
- Multi-warehouse inventory
- Role-based admin permissions (granular access control)
- Product reviews/ratings
- Loyalty programs
- Referral system

**Can be added based on actual business needs after launch.**

---

## Next Steps

1. **Confirm shared understanding** (this document)
2. **Create detailed specification** (technical spec with API contracts, data models, user flows)
3. **Break into tickets** (tracer-bullet implementation plan with blocking relationships)
4. **Implementation** (TDD approach, feature by feature)
5. **Code review** (standards + spec compliance)
6. **Deployment** (AWS setup, production launch)

---

## Related Documents

- `GLOSSARY.md` - Domain terminology
- `docs/adr/0001-simple-stock-count-over-batch-tracking.md` - Inventory tracking decision
- `docs/adr/0002-allow-over-limit-orders-with-review.md` - Credit limit enforcement decision
- `docs/agents/issue-tracker.md` - GitHub issue workflow
- `docs/agents/triage-labels.md` - Issue labeling convention
- `docs/agents/domain.md` - Domain documentation approach
