# Specification: B2B Chemical E-commerce Platform

## Problem Statement

Lab managers, hospital procurement officers, and research facility buyers currently order chemical products, lab reagents, diagnostic kits, and medical supplies through manual processes (phone calls, emails, paper catalogs). This creates friction:

- **For customers:** No self-service ordering, unclear pricing, difficult to track order status, manual invoice processing, no visibility into credit limits or payment history
- **For the business:** Manual quote generation, inefficient order processing, difficult inventory tracking, manual invoice generation, poor visibility into credit risk, lost sales from credit limit confusion

The business needs a professional B2B e-commerce platform that handles both immediate payment and credit account workflows, maintains GST compliance for Indian tax regulations, and provides institutional buyers with the self-service tools they expect while giving the business operational control over credit risk and inventory.

---

## Solution

A full-featured B2B e-commerce platform with:

**Customer-facing features:**
- Self-service product catalog with search and filtering
- Shopping cart and checkout with dual payment options (pay-at-checkout or credit)
- Account management (profile, order history, invoices, quotes, credit visibility)
- Quick reorder and favorites for repeat purchases

**Admin operations:**
- Product and inventory management with bulk operations
- Quote generation and management
- Order processing and fulfillment tracking
- Credit account approval and monitoring
- GST-compliant invoice generation
- Payment recording and credit management
- Customer analytics and reporting

**Technical foundation:**
- Modern web application (Node.js/TypeScript backend, React frontend)
- PostgreSQL database for reliability
- Razorpay payment gateway integration
- AWS cloud hosting for scalability
- GST calculation engine for tax compliance

---

## User Stories

### Customer Registration & Authentication

1. As a new lab buyer, I want to self-register with my organization details, so that I can browse products immediately
2. As a registering customer, I want to provide my GSTIN during signup, so that I receive GST-compliant invoices
3. As a registering customer, I want to only provide billing address initially, so that registration is quick and I can add shipping addresses later
4. As a registered customer, I want to log in securely, so that I can access my account and order history
5. As a customer with multiple users in my organization, I want each person to have their own login, so that we can track who placed which orders
6. As a logged-in customer, I want to log out, so that my session is secure on shared computers

### Product Discovery & Search

7. As a buyer, I want to search for products by name, so that I can quickly find what I need
8. As a buyer, I want to search by HSN code, so that I can find products by their tax classification
9. As a buyer, I want to search by manufacturer/make, so that I can find products from specific brands
10. As a buyer, I want live search results as I type, so that I find products faster
11. As a buyer, I want fuzzy search matching, so that typos don't prevent me from finding products
12. As a buyer, I want to browse products by category, so that I can discover what's available
13. As a buyer, I want to filter products by subcategory, so that I can narrow my search within a category
14. As a buyer, I want to filter by manufacturer, so that I can see only specific brands
15. As a buyer, I want to filter by stock status, so that I only see available products
16. As a buyer, I want to sort search results by relevance, so that the best matches appear first
17. As a buyer, I want to sort by price (low to high and high to low), so that I can find products in my budget
18. As a buyer, I want to sort by name (A-Z), so that I can browse alphabetically
19. As a buyer, I want to see product images, so that I can visually confirm what I'm ordering
20. As a buyer, I want to see product details (description, HSN code, pack size, unit, make), so that I know exactly what I'm buying
21. As a buyer, I want to see both ex-GST and inclusive-GST pricing, so that I understand the total cost
22. As a buyer, I want to see stock status (in stock / out of stock), so that I know if I can order now

### Shopping Cart

23. As a buyer, I want to add products to my cart, so that I can order multiple items together
24. As a buyer, I want to adjust quantities in my cart, so that I can order the right amount
25. As a buyer, I want to remove items from my cart, so that I only order what I need
26. As a buyer, I want to see my cart total (subtotal, GST breakdown, shipping, grand total), so that I know what I'll pay
27. As a buyer, I want my cart to persist across sessions, so that I don't lose items if I close my browser
28. As a buyer, I want to see shipping charges calculated based on order value, so that I know if I qualify for free shipping
29. As a buyer, I want clear indication of the free shipping threshold, so that I can add more items to qualify

### Favorites & Reordering

30. As a buyer, I want to add products to my favorites list, so that I can quickly find frequently-ordered items
31. As a buyer, I want to remove products from favorites, so that my list stays relevant
32. As a buyer, I want to add favorites directly to cart, so that reordering is fast
33. As a buyer, I want to view my past orders, so that I can reference what I bought before
34. As a buyer, I want to click "Reorder" on a past order, so that all those items are added to my cart at once
35. As a buyer, I want to adjust quantities on reordered items before checkout, so that I can customize the repeat order

### Checkout - Address & Shipping

36. As a buyer at checkout, I want to select a shipping address from my saved addresses, so that I don't re-type it each time
37. As a buyer at checkout, I want to add a new shipping address, so that I can ship to different locations
38. As a buyer at checkout, I want my billing address used by default for shipping, so that checkout is faster when shipping to same location
39. As a buyer at checkout, I want to see calculated shipping charges, so that I know the final cost before payment

### Checkout - Payment Options

40. As a buyer with a credit account, I want to choose "Credit" at checkout, so that I can order on payment terms without paying now
41. As a buyer without credit (or choosing not to use it), I want to choose "Pay at Checkout", so that I can pay immediately
42. As a buyer paying at checkout, I want to pay via Razorpay (UPI/cards/net banking), so that payment is instant and convenient
43. As a buyer paying at checkout, I want to choose bank transfer, so that I can pay through my finance department's process
44. As a buyer choosing bank transfer, I want to see your bank details immediately, so that I can initiate the transfer
45. As a buyer who paid by bank transfer, I want to upload payment proof, so that my order can be confirmed
46. As a buyer paying with Razorpay, I want instant order confirmation, so that I know my order is placed

### Orders - Customer View

47. As a buyer, I want to receive order confirmation email, so that I have a record of my purchase
48. As a buyer, I want to view my order status, so that I know where my order is in the fulfillment process
49. As a buyer, I want to see order details (items, quantities, prices, totals), so that I can verify what I ordered
50. As a buyer, I want to cancel my order before it ships, so that I can change my mind
51. As a buyer, I want to receive email notification when my order ships, so that I know it's on the way
52. As a buyer, I want to see tracking number for my shipment, so that I can track delivery
53. As a buyer, I want to click tracking number to see courier tracking page, so that I can see delivery progress
54. As a buyer, I want to download invoice for my order, so that I can process it through accounts payable

### Credit Account Management - Customer View

55. As a customer with a credit account, I want to see my credit limit, so that I know my approved borrowing capacity
56. As a customer with a credit account, I want to see my available credit, so that I know how much I can order now
57. As a customer with a credit account, I want to see my outstanding balance, so that I know what I owe
58. As a customer with a credit account, I want to see unpaid invoices with due dates, so that I can plan payments
59. As a customer with a credit account, I want to see payment terms (Net 30, etc.), so that I understand when payment is due
60. As a customer trying to place an over-limit order, I want clear messaging that the order needs approval, so that I understand it's not rejected
61. As a customer with an over-limit order pending, I want to see its status, so that I know if admin has reviewed it

### Quotes - Customer View

62. As a customer, I want to view quotes sent to me by the sales team, so that I can review pricing
63. As a customer viewing a quote, I want to see all quoted items with prices, so that I know what's offered
64. As a customer viewing a quote, I want to see validity period, so that I know how long the pricing is good for
65. As a customer with a valid quote, I want to click "Accept Quote" to convert it to an order, so that I don't have to manually re-enter items
66. As a customer accepting a quote, I want prices locked from the quote, so that I get the quoted price even if product prices changed
67. As a customer viewing an expired quote, I want clear indication it's expired, so that I know to contact sales for updated pricing

### Customer Support

68. As a customer, I want to see a prominently displayed phone number, so that I can call for urgent issues
69. As a customer, I want to submit a contact form, so that I can get help without calling
70. As a customer, I want to read FAQ page, so that I can self-serve answers to common questions
71. As a customer, I want to see return and cancellation policies clearly, so that I understand the terms

### Admin - Dashboard

72. As an admin, I want to see today's order count and revenue on dashboard, so that I can monitor daily performance
73. As an admin, I want to see count of orders needing credit review, so that I can prioritize approvals
74. As an admin, I want to see count of low-stock products, so that I know what needs reordering
75. As an admin, I want to see recent orders, so that I can quickly check latest activity
76. As an admin, I want to click any dashboard item to drill into details, so that I can investigate further

### Admin - Product Management

77. As an admin, I want to add a new product with all details (name, description, HSN, make, pack size, unit, price, category, stock), so that it appears in the catalog
78. As an admin, I want to edit existing product details, so that I can update pricing or information
79. As an admin, I want to delete a product, so that I can remove discontinued items
80. As an admin, I want to upload a product image, so that customers can see what they're buying
81. As an admin, I want to set a product's stock quantity, so that customers see accurate availability
82. As an admin, I want to set a low stock threshold per product, so that I get alerted at the right level for each item
83. As an admin, I want to bulk upload products from CSV, so that I can add many products quickly
84. As an admin, I want to bulk update prices and stock from CSV, so that I can make changes efficiently
85. As an admin, I want to see validation errors on bulk upload, so that I can fix issues and re-upload
86. As an admin, I want to search/filter products in admin panel, so that I can find specific products to edit

### Admin - Inventory Management

87. As an admin receiving new stock, I want to record batch details (batch number, expiry date, supplier, quantity, date received), so that I have traceability
88. As an admin, I want to adjust stock quantities with reason notes, so that I can correct discrepancies
89. As an admin, I want to view inventory receive history, so that I can audit stock movements
90. As an admin, I want to view all low-stock products in one place, so that I can prioritize reordering
91. As an admin, I want to view all out-of-stock products in one place, so that I can restore availability
92. As an admin, I want to receive daily email digest of low-stock products, so that I'm proactively alerted
93. As an admin, I want the email digest to only send if there are low-stock items, so that I'm not spammed with empty alerts

### Admin - Category Management

94. As an admin, I want to create main categories, so that I can organize the catalog at the top level
95. As an admin, I want to create subcategories under main categories, so that I can provide detailed classification
96. As an admin, I want to edit category names, so that I can refine the organization
97. As an admin, I want to reorder categories, so that important ones appear first
98. As an admin, I want to delete empty categories, so that the catalog stays clean

### Admin - Order Management

99. As an admin, I want to see all orders with filters (status, date range, customer, payment type), so that I can find specific orders
100. As an admin, I want to view order details, so that I can see what customer ordered
101. As an admin, I want to see customer contact information on order, so that I can reach them if needed
102. As an admin, I want to see shipping address on order, so that I know where to send it
103. As an admin, I want to update order status (Pending → Confirmed → Processing → Shipped → Delivered), so that customers see progress
104. As an admin processing an order, I want to mark it as "Processing", so that warehouse knows to pick and pack
105. As an admin shipping an order, I want to enter tracking number, so that customer can track delivery
106. As an admin shipping an order, I want invoice auto-generated, so that I don't have to create it manually
107. As an admin, I want to cancel an order before it ships, so that I can handle customer cancellations or stock issues
108. As an admin, I want to export orders to CSV/Excel, so that I can analyze data externally
109. As an admin, I want to filter orders needing credit review, so that I can process them quickly

### Admin - Credit Review Workflow

110. As an admin, I want to see all orders flagged for credit review, so that I can approve or reject them
111. As an admin reviewing an over-limit order, I want to see customer's current outstanding balance, so that I can assess risk
112. As an admin reviewing an over-limit order, I want to see customer's payment history, so that I can judge their creditworthiness
113. As an admin reviewing an over-limit order, I want to see how much over-limit the order is, so that I can gauge the risk
114. As an admin, I want to approve an over-limit order, so that it proceeds to fulfillment despite being over-limit
115. As an admin, I want to reject an over-limit order and notify customer to pay down balance, so that credit risk is managed
116. As an admin, I want to cancel an over-limit order, so that I can decline risky orders
117. As an admin, I want to receive email notification when order needs credit review, so that I can respond quickly

### Admin - Customer Management

118. As an admin, I want to view all customers with search and filter, so that I can find specific accounts
119. As an admin, I want to view customer details (org info, GSTIN, addresses, users), so that I can verify account information
120. As an admin, I want to view customer's order history, so that I can see their purchasing patterns
121. As an admin, I want to view customer's payment history, so that I can assess reliability
122. As an admin, I want to approve credit for a customer, so that they can order on payment terms
123. As an admin, I want to set credit limit for a customer, so that exposure is controlled
124. As an admin, I want to set payment terms for a customer (Net 15/30/45/60), so that due dates are clear
125. As an admin, I want to adjust an existing customer's credit limit, so that I can increase or decrease their capacity
126. As an admin, I want to see customer's current outstanding balance, so that I know what they owe
127. As an admin, I want to see customer's available credit, so that I can advise them on ordering capacity
128. As an admin, I want to see customer analytics (total spend MTD/YTD/lifetime, order frequency, payment behavior), so that I can identify high-value customers and credit risks

### Admin - Quote Management

129. As an admin, I want to create a new quote for a customer, so that I can respond to pricing inquiries
130. As an admin creating a quote, I want to select an existing customer, so that quote is linked to their account
131. As an admin creating a quote, I want to add products to the quote, so that I can specify what I'm offering
132. As an admin creating a quote, I want to set prices per line item, so that I can offer custom pricing
133. As an admin creating a quote, I want to set validity period (default 15 days), so that pricing doesn't remain open indefinitely
134. As an admin, I want to generate PDF of the quote, so that I can email it to customer
135. As an admin, I want to view all quotes with filters (status, customer, date), so that I can track what's been quoted
136. As an admin, I want to see which quotes have been accepted, so that I can track conversion
137. As an admin, I want to see which quotes have expired, so that I can follow up with customer
138. As an admin, I want to email quote PDF to customer, so that they receive the offer

### Admin - Invoice Management

139. As an admin, I want invoices auto-generated when order ships, so that I don't have to create them manually
140. As an admin, I want invoice to include all GST-required fields (sequential number, date, GSTINs, line items with HSN, GST breakdown), so that invoices are compliant
141. As an admin, I want invoice to calculate CGST/SGST for intra-state customers, so that tax is correct
142. As an admin, I want invoice to calculate IGST for inter-state customers, so that tax is correct
143. As an admin, I want invoice to include payment terms and due date, so that customer knows when to pay
144. As an admin, I want invoice to include company bank details, so that customer can make payment
145. As an admin, I want to view invoice PDF, so that I can review before sending
146. As an admin, I want to download invoice PDF, so that I can send it via email or print it
147. As an admin, I want to resend invoice email to customer, so that I can accommodate requests
148. As an admin, I want to view all invoices with filters (paid/unpaid, overdue, date range, customer), so that I can manage receivables

### Admin - Payment Recording

149. As an admin who received payment, I want to record payment against an invoice (date, amount, payment method, reference), so that invoice is marked paid
150. As an admin recording payment, I want invoice marked as paid once full amount recorded, so that outstanding balance updates automatically
151. As an admin recording payment, I want customer's available credit to increase, so that they can place new orders
152. As an admin, I want to view payment history for an invoice, so that I can see when customer paid
153. As an admin, I want to view all payments with filters (date range, customer, payment method), so that I can reconcile accounts

### Admin - Analytics & Reporting

154. As an admin, I want to see sales reports by date range, so that I can track revenue trends
155. As an admin, I want to see sales reports by category, so that I can identify best-performing product lines
156. As an admin, I want to see sales reports by customer, so that I can identify top customers
157. As an admin, I want to see credit risk dashboard (customers by outstanding balance, overdue invoices), so that I can manage collections
158. As an admin, I want to see top products by revenue, so that I can prioritize stock
159. As an admin, I want to see top products by quantity sold, so that I can identify popular items
160. As an admin, I want to see customer lifetime value report, so that I can segment customers
161. As an admin, I want to see payment behavior trends (on-time vs late payments), so that I can adjust credit policies
162. As an admin, I want to export any report to CSV, so that I can analyze in Excel

### Admin - System Configuration

163. As an admin, I want to configure company details (name, address, GSTIN, authorized signatory), so that invoices are correct
164. As an admin, I want to upload company logo, so that it appears on invoices and quotes
165. As an admin, I want to configure bank details, so that they appear on invoices
166. As an admin, I want to configure shipping rules (free shipping threshold, flat rate), so that correct charges apply
167. As an admin, I want to configure email templates, so that customer communications are on-brand
168. As an admin, I want to configure low stock threshold default, so that new products get sensible alerts

### Admin - User Management

169. As an admin, I want to create additional admin users, so that my team can help manage the system
170. As an admin, I want all admin users to have full access (single role), so that there's no permission complexity in v1

### Payment Verification (Bank Transfer)

171. As an admin, I want to see orders with pending bank transfer payment, so that I can verify payments
172. As an admin, I want to view uploaded payment proof, so that I can confirm payment was made
173. As an admin verifying a bank transfer, I want to mark order as confirmed, so that it proceeds to fulfillment
174. As an admin verifying a bank transfer that doesn't match, I want to contact customer, so that discrepancies can be resolved

### Email Notifications

175. As a customer, I want to receive order confirmation email with order details, so that I have immediate record
176. As a customer, I want to receive shipment notification email with tracking info, so that I know when to expect delivery
177. As a customer, I want to receive invoice email with PDF attached, so that I can process payment
178. As an admin, I want to receive email when new order is placed, so that I can start fulfillment
179. As an admin, I want to receive email when order needs credit review, so that I can approve quickly
180. As an admin, I want to receive daily digest of low-stock products, so that I can reorder

### Mobile Experience

181. As a buyer on mobile, I want to browse products on my phone, so that I can order while away from desk
182. As a buyer on mobile, I want to search for products on my phone, so that I can find what I need quickly
183. As a buyer on mobile, I want to add products to cart on my phone, so that I can complete the purchase
184. As a buyer on mobile, I want touch-friendly cart controls, so that I can adjust quantities easily
185. As a buyer on mobile, I want to complete checkout on my phone, so that I don't need to switch to desktop

### Error Handling & Validation

186. As a buyer, I want clear error messages when form validation fails, so that I know what to fix
187. As a buyer trying to add out-of-stock product to cart, I want clear messaging that it's unavailable, so that I don't waste time
188. As a buyer at checkout with insufficient credit, I want clear messaging about over-limit situation, so that I understand the delay
189. As a buyer, I want helpful error messages when payment fails, so that I can retry or choose another method
190. As an admin uploading invalid CSV, I want detailed error report, so that I can fix the data

---

## Implementation Decisions

### Architecture & Technology Stack

**Frontend:**
- React 18+ with TypeScript for type safety
- Component library: Tailwind CSS for professional/clinical styling (clean, white/light gray backgrounds, blue/green accents)
- State management: React Context for global state (user session, cart), local component state otherwise
- Routing: React Router for client-side navigation
- Form handling: React Hook Form with Zod for validation
- API client: Axios with interceptors for auth tokens and error handling
- Build tool: Vite for fast development and optimized production builds

**Backend:**
- Node.js with Express.js and TypeScript
- RESTful API design with consistent error responses
- Authentication: JWT tokens (access + refresh pattern) for customers, session-based for admin
- Validation: Zod schemas shared with frontend
- Database access: Kysely query builder (type-safe SQL)
- File uploads: Multer middleware for images and payment proofs
- PDF generation: PDFKit for invoices and quotes
- Email: Nodemailer with AWS SES as transport

**Database:**
- PostgreSQL 15+ for reliability and ACID compliance
- Migrations: Kysely migration system to track schema changes
- Indexes on frequently queried fields (product name, HSN code, customer GSTIN, order date, invoice due date)
- Full-text search using PostgreSQL's tsvector for product search
- Timestamps: Use `timestamptz` for all date/time fields

**Infrastructure:**
- AWS ECS (Fargate) for containerized application hosting
- AWS RDS PostgreSQL with automated backups
- AWS S3 for static assets (product images, invoices PDFs, payment proofs)
- AWS CloudFront CDN for S3 content delivery
- AWS SES for transactional emails
- AWS CloudWatch for logging and monitoring
- GitHub Actions for CI/CD pipeline

**Third-Party Integrations:**
- Razorpay Standard Checkout for payment processing (UPI, cards, net banking)
- Razorpay Webhooks for payment confirmation

### Database Schema Design

**Users Table:**
- id (primary key)
- customer_id (foreign key to customers, nullable for admin users)
- email (unique)
- password_hash
- role (enum: 'customer' | 'admin')
- is_active (boolean)
- created_at, updated_at

**Customers Table:**
- id (primary key)
- organization_name
- contact_person_name
- email
- phone
- gstin (unique, indexed)
- billing_address (JSONB with street, city, state, postal_code, country)
- has_credit (boolean, default false)
- credit_limit (decimal, nullable)
- payment_terms (enum: 'net_15' | 'net_30' | 'net_45' | 'net_60', nullable)
- created_at, updated_at

**Addresses Table:**
- id (primary key)
- customer_id (foreign key to customers)
- type (enum: 'billing' | 'shipping')
- contact_name
- phone
- address_line_1, address_line_2 (nullable)
- city, state, postal_code, country
- is_default (boolean)
- created_at, updated_at

**Categories Table:**
- id (primary key)
- name
- slug (unique, indexed)
- parent_id (self-referencing foreign key, nullable for top-level categories)
- display_order (integer)
- created_at, updated_at

**Products Table:**
- id (primary key)
- sku (unique, indexed, auto-generated)
- name (indexed for search)
- description (text)
- hsn_code (indexed)
- manufacturer (indexed)
- pack_size (e.g., "500g", "1VL", "10 discs")
- unit_of_measure (e.g., "g", "ml", "pieces")
- base_price (decimal, excluding GST)
- gst_rate (decimal, e.g., 9.0 for 9%)
- category_id (foreign key to categories, the subcategory)
- image_url (nullable)
- specifications (text, nullable)
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- is_active (boolean, default true)
- created_at, updated_at
- search_vector (tsvector for full-text search, indexed)

**InventoryReceipts Table:**
- id (primary key)
- product_id (foreign key to products)
- batch_number
- expiry_date (nullable)
- supplier_name
- quantity_received (integer)
- received_date (date)
- notes (text, nullable)
- created_by (foreign key to users)
- created_at

**Quotes Table:**
- id (primary key)
- quote_number (unique, sequential, e.g., "Q-2024-00001")
- customer_id (foreign key to customers)
- subtotal (decimal)
- gst_amount (decimal)
- total (decimal)
- validity_days (integer, default 15)
- issued_date (date)
- expires_at (date, calculated)
- status (enum: 'pending' | 'accepted' | 'expired' | 'cancelled')
- accepted_at (timestamp, nullable)
- notes (text, nullable)
- created_by (foreign key to users)
- created_at, updated_at

**QuoteItems Table:**
- id (primary key)
- quote_id (foreign key to quotes)
- product_id (foreign key to products)
- product_name (snapshot at quote time)
- hsn_code (snapshot)
- pack_size (snapshot)
- quantity (integer)
- unit_price (decimal, custom price set by admin)
- gst_rate (decimal, snapshot)
- line_total (decimal, calculated)
- created_at

**Orders Table:**
- id (primary key)
- order_number (unique, sequential, e.g., "ORD-2024-00001")
- customer_id (foreign key to customers)
- user_id (foreign key to users, who placed the order)
- quote_id (foreign key to quotes, nullable if not from quote)
- shipping_address (JSONB, snapshot)
- payment_type (enum: 'credit' | 'razorpay' | 'bank_transfer')
- payment_status (enum: 'pending' | 'paid' | 'failed')
- razorpay_order_id (nullable)
- razorpay_payment_id (nullable)
- bank_transfer_proof_url (nullable, S3 URL)
- subtotal (decimal)
- gst_amount (decimal)
- shipping_charge (decimal)
- total (decimal)
- status (enum: 'pending' | 'pending_credit_review' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled')
- tracking_number (nullable)
- shipped_at (timestamp, nullable)
- delivered_at (timestamp, nullable)
- cancelled_at (timestamp, nullable)
- cancellation_reason (text, nullable)
- created_at, updated_at

**OrderItems Table:**
- id (primary key)
- order_id (foreign key to orders)
- product_id (foreign key to products)
- product_name (snapshot at order time)
- sku (snapshot)
- hsn_code (snapshot)
- pack_size (snapshot)
- quantity (integer)
- unit_price (decimal, snapshot of price at order time)
- gst_rate (decimal, snapshot)
- line_total (decimal, calculated)
- created_at

**Invoices Table:**
- id (primary key)
- invoice_number (unique, sequential, e.g., "INV-2024-00001")
- order_id (foreign key to orders, unique - one invoice per order)
- customer_id (foreign key to customers)
- invoice_date (date, set when order ships)
- due_date (date, calculated from invoice_date + payment_terms)
- subtotal (decimal)
- cgst_amount (decimal, nullable - for intra-state)
- sgst_amount (decimal, nullable - for intra-state)
- igst_amount (decimal, nullable - for inter-state)
- total (decimal)
- payment_status (enum: 'unpaid' | 'paid')
- paid_at (timestamp, nullable)
- pdf_url (S3 URL, generated)
- created_at, updated_at

**Payments Table:**
- id (primary key)
- invoice_id (foreign key to invoices)
- amount (decimal)
- payment_date (date)
- payment_method (enum: 'razorpay' | 'bank_transfer' | 'other')
- reference_number (nullable, bank transaction ref or Razorpay payment ID)
- notes (text, nullable)
- recorded_by (foreign key to users, admin who recorded it)
- created_at

**Favorites Table:**
- id (primary key)
- customer_id (foreign key to customers)
- product_id (foreign key to products)
- created_at
- Unique constraint on (customer_id, product_id)

**SystemConfig Table:**
- id (primary key)
- key (unique, e.g., "company_name", "gstin", "logo_url", "bank_details", "free_shipping_threshold", "flat_shipping_rate")
- value (JSONB for complex configs, text for simple ones)
- updated_by (foreign key to users)
- updated_at

### API Contract Design

**Base URL:** `/api/v1`

**Authentication:**
- Customer endpoints require JWT token in `Authorization: Bearer <token>` header
- Admin endpoints require session cookie
- 401 Unauthorized for missing/invalid auth
- 403 Forbidden for insufficient permissions

**Standard Error Response:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ]
  }
}
```

**Pagination Standard:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "perPage": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

**Key Endpoints:**

**Auth:**
- `POST /api/v1/auth/register` - Customer registration
- `POST /api/v1/auth/login` - Customer login (returns JWT)
- `POST /api/v1/auth/logout` - Invalidate session
- `POST /api/v1/auth/refresh` - Refresh JWT token
- `POST /api/v1/admin/login` - Admin login (session-based)
- `POST /api/v1/admin/logout` - Admin logout

**Products (Public):**
- `GET /api/v1/products` - List/search products (query params: search, category, manufacturer, inStock, sort, page, perPage)
- `GET /api/v1/products/:id` - Get product details
- `GET /api/v1/categories` - List categories with subcategories

**Cart (Customer):**
- `GET /api/v1/cart` - Get current cart
- `POST /api/v1/cart/items` - Add item to cart
- `PATCH /api/v1/cart/items/:itemId` - Update quantity
- `DELETE /api/v1/cart/items/:itemId` - Remove item
- `DELETE /api/v1/cart` - Clear cart

**Favorites (Customer):**
- `GET /api/v1/favorites` - List favorites
- `POST /api/v1/favorites` - Add to favorites (body: { productId })
- `DELETE /api/v1/favorites/:productId` - Remove from favorites

**Checkout (Customer):**
- `POST /api/v1/checkout/calculate` - Calculate totals (subtotal, GST, shipping, total)
- `POST /api/v1/orders` - Place order (body: shipping address, payment type, razorpay details if applicable)

**Orders (Customer):**
- `GET /api/v1/orders` - List my orders
- `GET /api/v1/orders/:id` - Get order details
- `POST /api/v1/orders/:id/cancel` - Cancel order (only if not shipped)
- `POST /api/v1/orders/:id/reorder` - Add order items to cart

**Quotes (Customer):**
- `GET /api/v1/quotes` - List my quotes
- `GET /api/v1/quotes/:id` - Get quote details
- `POST /api/v1/quotes/:id/accept` - Accept quote (creates order)

**Invoices (Customer):**
- `GET /api/v1/invoices` - List my invoices
- `GET /api/v1/invoices/:id` - Get invoice details
- `GET /api/v1/invoices/:id/pdf` - Download invoice PDF

**Account (Customer):**
- `GET /api/v1/account/profile` - Get my profile
- `PATCH /api/v1/account/profile` - Update profile
- `GET /api/v1/account/addresses` - List my addresses
- `POST /api/v1/account/addresses` - Add address
- `PATCH /api/v1/account/addresses/:id` - Update address
- `DELETE /api/v1/account/addresses/:id` - Delete address
- `GET /api/v1/account/credit` - Get credit info (limit, available, outstanding balance)

**Admin - Products:**
- `GET /api/v1/admin/products` - List all products
- `GET /api/v1/admin/products/:id` - Get product
- `POST /api/v1/admin/products` - Create product
- `PATCH /api/v1/admin/products/:id` - Update product
- `DELETE /api/v1/admin/products/:id` - Delete product
- `POST /api/v1/admin/products/bulk-import` - Bulk upload (CSV)
- `POST /api/v1/admin/products/bulk-update` - Bulk update (CSV)

**Admin - Inventory:**
- `POST /api/v1/admin/inventory/receive` - Record inventory receipt
- `GET /api/v1/admin/inventory/receipts` - List receipts
- `POST /api/v1/admin/inventory/adjust` - Adjust stock
- `GET /api/v1/admin/inventory/low-stock` - List low-stock products
- `GET /api/v1/admin/inventory/out-of-stock` - List out-of-stock products

**Admin - Orders:**
- `GET /api/v1/admin/orders` - List all orders (filters: status, customer, dateFrom, dateTo, paymentType)
- `GET /api/v1/admin/orders/:id` - Get order details
- `PATCH /api/v1/admin/orders/:id/status` - Update order status
- `POST /api/v1/admin/orders/:id/tracking` - Add tracking number
- `POST /api/v1/admin/orders/:id/cancel` - Cancel order
- `GET /api/v1/admin/orders/credit-review` - List orders pending credit review
- `POST /api/v1/admin/orders/:id/approve-credit` - Approve over-limit order
- `GET /api/v1/admin/orders/export` - Export orders CSV

**Admin - Customers:**
- `GET /api/v1/admin/customers` - List customers
- `GET /api/v1/admin/customers/:id` - Get customer details
- `PATCH /api/v1/admin/customers/:id` - Update customer
- `POST /api/v1/admin/customers/:id/credit` - Set/update credit (limit, payment terms)
- `GET /api/v1/admin/customers/:id/analytics` - Customer analytics

**Admin - Quotes:**
- `GET /api/v1/admin/quotes` - List quotes
- `GET /api/v1/admin/quotes/:id` - Get quote
- `POST /api/v1/admin/quotes` - Create quote
- `GET /api/v1/admin/quotes/:id/pdf` - Generate PDF

**Admin - Invoices:**
- `GET /api/v1/admin/invoices` - List invoices (filters: status, customer, dateFrom, dateTo, overdue)
- `GET /api/v1/admin/invoices/:id` - Get invoice
- `GET /api/v1/admin/invoices/:id/pdf` - Generate/download PDF
- `POST /api/v1/admin/invoices/:id/send` - Resend invoice email

**Admin - Payments:**
- `POST /api/v1/admin/payments` - Record payment (body: invoiceId, amount, paymentDate, method, reference)
- `GET /api/v1/admin/payments` - List payments

**Admin - Analytics:**
- `GET /api/v1/admin/analytics/sales` - Sales reports (query params: dateFrom, dateTo, groupBy: day/week/month)
- `GET /api/v1/admin/analytics/credit-risk` - Credit risk dashboard
- `GET /api/v1/admin/analytics/top-products` - Top products by revenue/quantity
- `GET /api/v1/admin/analytics/customers` - Customer metrics

**Admin - Config:**
- `GET /api/v1/admin/config` - Get system configuration
- `PATCH /api/v1/admin/config` - Update system configuration

### Business Logic Modules

**GST Calculation Module:**
- Input: product (with HSN code and GST rate), customer state, supplier state
- Logic:
  - If customer state === supplier state: calculate CGST and SGST (rate split in half)
  - If customer state !== supplier state: calculate IGST (full rate)
- Output: { type: 'intra' | 'inter', cgst, sgst, igst, total }
- Pure function, testable in isolation

**Credit Availability Module:**
- Input: customer's credit limit, customer's current outstanding balance, proposed order total
- Logic:
  - Outstanding balance = sum of unpaid invoices
  - Available credit = credit limit - outstanding balance
  - If order total <= available credit: { allowed: true }
  - If order total > available credit: { allowed: false, needsReview: true, overLimitAmount: order total - available credit }
- Output: decision object
- Pure function

**Invoice Number Generation:**
- Input: last invoice number (e.g., "INV-2024-00123")
- Logic: Extract year and sequence, increment sequence, roll to 1 if year changed
- Output: next invoice number (e.g., "INV-2024-00124")
- Handles year boundary (INV-2024-99999 → INV-2025-00001)

**Order Number Generation:**
- Same pattern as invoice number, prefix "ORD-"

**Quote Number Generation:**
- Same pattern, prefix "Q-"

**Due Date Calculation:**
- Input: invoice date, payment terms (Net 15/30/45/60)
- Logic: Add days to invoice date
- Output: due date
- Handle weekends? (Not in v1 - simple date arithmetic)

**Shipping Charge Calculation:**
- Input: order subtotal, shipping config (free shipping threshold, flat rate)
- Logic:
  - If subtotal >= free shipping threshold: return 0
  - Else: return flat rate
- Output: shipping charge

**Outstanding Balance Calculation:**
- Input: customer ID
- Logic: Query database for sum of unpaid invoices for that customer
- Output: total outstanding balance
- Not a pure function (database query), but testable with integration tests

### Frontend Structure

**Page Components:**
- HomePage - Hero, featured products, categories
- ProductListPage - Search results, category browse, filters, pagination
- ProductDetailPage - Product info, add to cart
- CartPage - Cart items, totals, checkout button
- CheckoutPage - Address selection, payment method, place order
- OrderHistoryPage - List of orders, reorder buttons
- OrderDetailPage - Order details, tracking, invoice download
- FavoritesPage - Saved products
- QuotesPage - List of quotes
- QuoteDetailPage - Quote details, accept quote
- AccountPage - Profile, addresses, credit info
- LoginPage - Customer login
- RegisterPage - Customer registration
- ContactPage - Contact form, FAQ
- AdminDashboard - Stats, alerts
- AdminProductsPage - Product list, CRUD
- AdminInventoryPage - Receive stock, low stock view
- AdminOrdersPage - Order list, filters
- AdminOrderDetailPage - Order details, status update
- AdminCustomersPage - Customer list
- AdminCustomerDetailPage - Customer details, credit management
- AdminQuotesPage - Quote list, create quote
- AdminInvoicesPage - Invoice list, payment recording
- AdminAnalyticsPage - Reports and charts
- AdminConfigPage - System settings

**Reusable Components:**
- ProductCard - Display product in grid
- ProductSearchBar - Search with autocomplete
- CategoryNav - Browse categories
- CartSummary - Subtotal, GST, shipping, total
- AddressForm - Reusable address input
- OrderStatusBadge - Visual order status
- DataTable - Sortable, filterable table (admin)
- Modal - Reusable modal dialog
- Button, Input, Select - Base form controls

**State Management:**
- AuthContext - Current user, login/logout
- CartContext - Cart items, add/remove/update
- ConfigContext - System config (shipping rules, company details)
- Use React Query (TanStack Query) for server state caching

### Payment Integration

**Razorpay Standard Checkout:**
- Backend creates Razorpay order on `POST /api/v1/orders` with payment_type=razorpay
- Returns razorpay_order_id to frontend
- Frontend opens Razorpay checkout modal with order_id, amount, customer details
- Customer completes payment in Razorpay modal
- Razorpay redirects with payment_id on success
- Frontend sends payment_id to backend for verification
- Backend verifies signature, marks order as paid, confirms order
- Webhook from Razorpay also updates payment status (idempotent handling)

**Bank Transfer:**
- Customer selects bank transfer at checkout
- Order created with payment_type=bank_transfer, status=pending
- Frontend shows bank details (from system config)
- Customer uploads payment proof (image/PDF)
- Uploaded to S3, URL saved in order.bank_transfer_proof_url
- Admin views proof in admin panel
- Admin marks order as confirmed manually
- Order proceeds to fulfillment

### Email Templates

**Customer Emails:**
- Order Confirmation: Order number, items, total, payment info, estimated delivery
- Order Shipped: Order number, tracking number with link, expected delivery date
- Invoice Available: Invoice number, due date (if credit), download link, payment instructions

**Admin Emails:**
- New Order: Order number, customer name, total, link to order in admin
- Credit Review Needed: Customer name, order number, over-limit amount, link to review
- Low Stock Digest: Table of products below threshold with current stock levels

**Email Service:**
- Use AWS SES for sending
- Store email templates in database (SystemConfig table) for easy editing
- Use template engine (Handlebars) for variable substitution
- Track email status (sent, delivered, bounced) via SES webhooks (nice-to-have)

### File Storage

**S3 Buckets:**
- `protonlabs-products` - Product images (public read)
- `protonlabs-documents` - Invoices, quotes PDFs (private, signed URLs)
- `protonlabs-uploads` - Payment proofs, bulk import files (private)

**Upload Flow:**
- Frontend requests signed upload URL from backend
- Backend generates S3 presigned POST URL (expires in 10 minutes)
- Frontend uploads directly to S3
- Frontend sends S3 URL to backend in create/update request
- Backend stores URL in database

**File Naming Convention:**
- Products: `products/{sku}/{timestamp}-{filename}`
- Invoices: `invoices/{year}/{invoice_number}.pdf`
- Quotes: `quotes/{year}/{quote_number}.pdf`
- Payment proofs: `payment-proofs/{order_number}/{timestamp}-{filename}`

### Security Considerations

**Authentication:**
- Password hashing: bcrypt with salt rounds = 12
- JWT tokens: Short-lived access tokens (15 min), refresh tokens (7 days)
- Refresh token rotation on use
- HttpOnly cookies for refresh tokens (not accessible to JavaScript)
- Admin sessions: 1 hour timeout, regenerate session ID on login

**Authorization:**
- Customers can only access their own data (validate customer_id from JWT matches resource)
- Admin endpoints require admin role
- API rate limiting: 100 requests/minute per IP for public endpoints, 1000/minute for authenticated

**Input Validation:**
- All inputs validated with Zod schemas
- SQL injection prevented by parameterized queries (Kysely)
- XSS prevention: React auto-escapes, additional sanitization on rich text if added later
- CSRF protection: SameSite cookies + CSRF tokens for admin forms

**File Upload Security:**
- Validate file types (images: jpg/png, payment proofs: jpg/png/pdf)
- Scan uploaded files for malware (AWS GuardDuty or ClamAV)
- Limit file sizes (images: 5MB, documents: 10MB)
- Generate unique filenames to prevent overwriting

**GSTIN Validation:**
- Validate format (15 characters, starts with state code)
- Optional: Verify with GST API (government service, may be slow/unreliable)
- For v1: Format validation only, manual verification by admin if needed

**Sensitive Data:**
- Never log passwords, payment tokens, card details
- Mask payment references in logs (show last 4 digits only)
- Encrypt database backups
- Use environment variables for secrets (never commit to repo)

### Performance Optimization

**Database:**
- Indexes on frequently queried columns (see schema)
- Full-text search index on products.search_vector
- Avoid N+1 queries: Use JOIN or batch fetch related data
- Database connection pooling (pg-pool)
- Query timeouts (5 seconds default)

**API:**
- Response caching: Cache product list, categories (Redis or in-memory, 5 min TTL)
- Pagination on all list endpoints
- Lazy loading: Don't fetch unnecessary relations
- Compress responses (gzip)

**Frontend:**
- Code splitting: Lazy load routes, admin pages separate bundle
- Image optimization: Resize/compress on upload, serve WebP with fallback
- Use CDN for static assets (CloudFront)
- Memoize expensive computations (React.memo, useMemo)
- Debounce search input (300ms)
- Virtual scrolling for long lists (react-window)

**Monitoring:**
- CloudWatch metrics: Request count, latency, error rate, database connections
- Logging: Structured logs (JSON), log levels (error, warn, info, debug)
- Error tracking: Sentry or similar for exception monitoring
- Uptime monitoring: Pingdom or AWS CloudWatch synthetics

---

## Testing Decisions

### Testing Philosophy

**What makes a good test:**
- Tests external behavior, not implementation details
- Tests through the highest seam possible (integration tests preferred over unit tests)
- Tests are independent (can run in any order, don't share state)
- Tests are fast enough to run on every commit
- Test names describe the behavior being tested (Given X, When Y, Then Z)

### Testing Seams

**1. Backend API Integration Tests (Primary Seam)**

These tests hit the full HTTP API and verify end-to-end behavior including database interactions.

**Setup:**
- Use separate PostgreSQL test database (reset between test suites)
- Run migrations before tests
- Seed necessary data (categories, test products, test customers)
- Use Supertest for HTTP assertions
- Use test fixtures for common data (sample product, sample customer with credit)

**Coverage:**
- Authentication flows (register, login, JWT refresh)
- Product search and filtering (verify correct products returned, pagination works)
- Cart operations (add, update, remove, calculate totals)
- Order placement (credit account, pay-at-checkout, over-limit scenarios)
- GST calculation (intra-state vs inter-state)
- Credit limit enforcement (available credit calculation, over-limit flagging)
- Invoice generation (auto-creation on ship, correct GST breakdown)
- Payment recording (outstanding balance updates, credit becomes available)
- Quote acceptance (order created with locked prices)
- Admin operations (product CRUD, customer credit management, order status updates)

**Example test:**
```typescript
describe('POST /api/v1/orders - Credit Account', () => {
  it('flags order for credit review when over limit', async () => {
    // Given: Customer with Rs. 50,000 limit, Rs. 45,000 outstanding
    const customer = await createTestCustomer({ creditLimit: 50000 });
    await createUnpaidInvoice(customer.id, 45000);
    const token = await loginAsCustomer(customer);
    
    // When: Customer places Rs. 10,000 order (over limit by Rs. 5,000)
    const response = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: testProduct.id, quantity: 2 }], // Rs. 10,000 total
        shippingAddressId: customer.defaultAddressId,
        paymentType: 'credit'
      });
    
    // Then: Order created but flagged for review
    expect(response.status).toBe(201);
    expect(response.body.order.status).toBe('pending_credit_review');
    expect(response.body.order.total).toBe(10000);
    
    // And: Order exists in database with correct status
    const order = await db.selectFrom('orders').where('id', '=', response.body.order.id).executeTakeFirst();
    expect(order.status).toBe('pending_credit_review');
  });
});
```

**Prior art:** None (greenfield), but follow patterns from established Express + PostgreSQL test suites (e.g., Hono, Fastify examples)

**2. Frontend Component Tests (UI Seam)**

These tests verify user-facing components render correctly and handle interactions.

**Setup:**
- React Testing Library for rendering and user interaction
- Mock Service Worker (MSW) to intercept API calls
- Testing utilities to wrap components with necessary contexts (Auth, Cart, Config)

**Coverage:**
- Product search (typing triggers API call, results display)
- Product card (displays correct info, add to cart button works)
- Cart (shows items, quantity updates work, totals calculated correctly)
- Checkout (address selection, payment method selection, form validation)
- Order history (displays orders, reorder button adds to cart)
- Admin order detail (status update changes order, tracking number saves)

**Example test:**
```typescript
describe('ProductSearch', () => {
  it('shows search results when user types', async () => {
    // Mock API response
    server.use(
      rest.get('/api/v1/products', (req, res, ctx) => {
        const search = req.url.searchParams.get('search');
        if (search === 'amikacin') {
          return res(ctx.json({
            data: [{ id: 1, name: 'Amikacin 30mcg Disc', price: 1.97 }]
          }));
        }
        return res(ctx.json({ data: [] }));
      })
    );
    
    // Render component
    render(<ProductSearch />);
    
    // User types in search box
    const input = screen.getByPlaceholderText('Search products...');
    await userEvent.type(input, 'amikacin');
    
    // Results appear
    await waitFor(() => {
      expect(screen.getByText('Amikacin 30mcg Disc')).toBeInTheDocument();
    });
  });
});
```

**Prior art:** None (greenfield), follow React Testing Library best practices and patterns

**3. Business Logic Unit Tests (Pure Function Seam)**

These test core calculations and rules in isolation.

**Setup:**
- Jest or Vitest for test runner
- Pure functions, no database or HTTP

**Coverage:**
- GST calculation (intra-state returns CGST/SGST, inter-state returns IGST)
- Credit availability (correctly calculates available credit, identifies over-limit)
- Invoice/order/quote number generation (increments correctly, handles year boundary)
- Due date calculation (adds correct days based on payment terms)
- Shipping charge calculation (free above threshold, flat rate below)

**Example test:**
```typescript
describe('calculateGST', () => {
  it('returns CGST and SGST for intra-state transaction', () => {
    const product = { gstRate: 9.0 };
    const amount = 1000;
    const customerState = 'Delhi';
    const supplierState = 'Delhi';
    
    const result = calculateGST(product.gstRate, amount, customerState, supplierState);
    
    expect(result.type).toBe('intra');
    expect(result.cgst).toBe(45); // 4.5% of 1000
    expect(result.sgst).toBe(45); // 4.5% of 1000
    expect(result.igst).toBe(0);
    expect(result.total).toBe(90);
  });
  
  it('returns IGST for inter-state transaction', () => {
    const product = { gstRate: 9.0 };
    const amount = 1000;
    const customerState = 'Delhi';
    const supplierState = 'Maharashtra';
    
    const result = calculateGST(product.gstRate, amount, customerState, supplierState);
    
    expect(result.type).toBe('inter');
    expect(result.cgst).toBe(0);
    expect(result.sgst).toBe(0);
    expect(result.igst).toBe(90); // 9% of 1000
    expect(result.total).toBe(90);
  });
});
```

**Prior art:** None (greenfield), standard unit testing patterns

### Test Data Management

**Fixtures:**
- Create reusable test data factories (e.g., `createTestProduct()`, `createTestCustomer()`)
- Use libraries like Fishery or custom factories
- Seed minimal data needed for each test (avoid heavy fixtures)

**Database Cleanup:**
- Truncate all tables between test suites
- Use transactions: Begin transaction before test, rollback after test (fastest)
- Or reset database: Drop/recreate schema before test run (slower but cleaner)

### Test Coverage Goals

**Minimum coverage:**
- Backend: 80% line coverage on business logic and API routes
- Frontend: 70% coverage on user-facing components
- 100% coverage on critical paths (order placement, payment processing, credit calculations)

**Don't test:**
- Third-party libraries (Razorpay SDK, etc.)
- Simple getters/setters
- Configuration files
- Database migrations (manual verification)

### Continuous Integration

**GitHub Actions workflow:**
- Trigger on: Push to main, pull request
- Steps:
  1. Checkout code
  2. Install dependencies
  3. Run linter (ESLint, Prettier)
  4. Run TypeScript compiler (check types)
  5. Start PostgreSQL service
  6. Run migrations
  7. Run backend tests
  8. Run frontend tests
  9. Build production bundle (verify it builds)
  10. Upload coverage report (Codecov)
  
**Pull request checks:**
- All tests must pass
- Coverage must not decrease by more than 1%
- Lint/type errors block merge

---

## Out of Scope

The following features are explicitly deferred to future versions:

**Customer-Side:**
- Customer-initiated quote requests (admin creates all quotes in v1)
- Order approval workflow for multi-user accounts (all users can place orders directly)
- Partial payments on invoices (one payment per invoice)
- Partial order fulfillment and split shipments (ship complete order at once)
- Returns processing (handled offline/manually)
- Product reviews and ratings
- Wishlist sharing between users
- Loyalty program or reward points
- Referral system
- Saved payment methods (enter payment details each time)
- Subscription/recurring orders
- Product bundles or kits

**Admin-Side:**
- Automated courier integration (Shiprocket, Delhivery APIs for rates and tracking)
- Batch-level inventory tracking (we track batch info but not batch quantities separately)
- Multi-warehouse inventory management
- Role-based admin permissions (all admins have full access in v1)
- Automated low-stock purchase orders
- Supplier management and purchase orders
- Barcode/QR code scanning for inventory
- Advanced analytics (predictive analytics, ML recommendations)
- CRM features (customer segmentation campaigns, automated marketing)
- Accounting software integration (QuickBooks, Tally) - CSV export is sufficient for v1
- Multi-currency support (INR only)
- Multi-language support (English only)

**Technical:**
- Mobile native apps (responsive web is sufficient)
- Real-time notifications (WebSockets for order updates)
- Live chat support (contact form is sufficient)
- Advanced search (faceted search, filters by chemical properties)
- Product recommendations engine
- A/B testing framework
- Offline mode for progressive web app
- GraphQL API (REST is sufficient)

**Business Rules:**
- Volume-based pricing / bulk discounts
- Customer-specific pricing beyond quotes
- Minimum order quantities or values
- Tiered shipping rates by weight or zone
- Sales tax for international orders
- Export documentation (we're India domestic only in v1)

These features can be prioritized and added in future iterations based on actual customer feedback and business needs.

---

## Further Notes

### Design References

The UI should follow a professional/clinical design aesthetic:

**Visual Style:**
- Clean, white/light gray backgrounds (#FFFFFF, #F7F9FC)
- Blue or green accent color for trust (e.g., #0066CC for links/buttons, #10B981 for success states)
- Clear, highly readable typography (Inter, Source Sans Pro, or Roboto)
- Generous white space, not cluttered
- Card-based layouts for products and content blocks
- Subtle shadows for depth (avoid heavy shadows)

**Inspiration:**
- https://cynorlaboratories.net/ - Professional, clean product presentation
- https://chemicals.innovativus.tech/ - Clear categorization and search
- Amazon Business - B2B e-commerce patterns (not visual style, but UX patterns)

**Component Examples:**
- Product cards: Image top, product name, HSN code (subtle), pack size, price prominent, stock status badge, add to cart button
- Search bar: Prominent in header, search icon left, clear button right, autocomplete dropdown
- Data tables (admin): Striped rows, sortable columns, action buttons right-aligned
- Forms: Clear labels above inputs, inline validation, error messages in red below field

### Deployment Strategy

**Initial Launch:**
- Deploy to AWS ECS Fargate (single container, scale later)
- RDS PostgreSQL db.t3.micro (upgrade based on load)
- S3 + CloudFront for assets
- Route 53 for DNS
- SSL certificate via AWS Certificate Manager
- Use environment-based config (dev, staging, production)

**CI/CD Pipeline:**
- GitHub Actions builds Docker image on push to main
- Push image to AWS ECR
- Update ECS service with new image
- Run database migrations automatically (or manual gate)
- Zero-downtime deployment (rolling update)

**Monitoring Setup:**
- CloudWatch dashboard with key metrics (request count, error rate, latency, DB connections)
- CloudWatch alarms for high error rate, slow response time
- Log aggregation (CloudWatch Logs Insights)
- Sentry for error tracking
- Uptime monitoring (external service pinging health check endpoint)

### Data Migration / Initial Setup

**Launch Checklist:**
1. Configure system settings (company details, GSTIN, bank details, logo)
2. Set up email templates
3. Create categories and subcategories
4. Import initial product catalog (CSV bulk upload)
5. Upload product images
6. Create admin users
7. Configure shipping rules (free shipping threshold, flat rate)
8. Test full order flow end-to-end (pay-at-checkout and credit)
9. Test invoice generation and GST calculations
10. Verify email notifications work
11. Test Razorpay integration on sandbox
12. Switch Razorpay to production keys
13. Launch!

**Product Import CSV Format:**
```csv
sku,name,description,hsn_code,manufacturer,pack_size,unit_of_measure,base_price,gst_rate,category_slug,stock_quantity,low_stock_threshold
,Amikacin Disc,"Antibiotic susceptibility disc",38221990,Himedia,1VL,vial,1.97,2.5,lab-reagents/antibiotics,1000,50
```
(If SKU is empty, auto-generate)

### Success Metrics

**Track these KPIs post-launch:**
- Orders per month
- Average order value
- Conversion rate (visitors to orders)
- Repeat customer rate
- Credit account payment behavior (% paying on time)
- Low stock alerts (how many, how often restocked)
- Order fulfillment time (pending to shipped)
- Customer support volume (contact form submissions)
- Search queries with zero results (product gaps)
- Cart abandonment rate

**Review quarterly and adjust priorities based on what's working and what's not.**

### Technical Debt to Address Later

**Known shortcuts in v1:**
- No database replica for read scaling (single primary)
- No Redis for caching (in-memory cache in Node.js process)
- No background job queue (long-running tasks like invoice PDF generation happen synchronously)
- Email sent synchronously (can slow down API responses)
- No automated testing of email templates (manual visual check)
- No integration tests for Razorpay (manual testing in sandbox)
- CSV import happens synchronously (could timeout on large files)
- No audit log of admin actions (who changed what when)
- Product search is basic PostgreSQL full-text (Elasticsearch would be better for large catalogs)

**When to address:**
- If performance becomes an issue (move to job queue, Redis, read replicas)
- If email delivery slows API responses (async queue)
- If CSV imports timeout (background processing)
- If compliance requires audit trail (add audit log)
- If search quality degrades with more products (Elasticsearch)

**Don't optimize prematurely** - build v1 simple and fast, add complexity only when real data shows the need.
