# Glossary

The canonical vocabulary for the chemical e-commerce platform.

---

## Customer Account

A registered organization (lab, hospital, research facility) that can place orders. Each account has:
- Organization details (name, GSTIN, addresses)
- One or more users (login credentials)
- Payment configuration (credit terms or pay-at-checkout only)
- Order history

**Not to be confused with:** User (the individual person who logs in).

---

## Credit Account

A Customer Account with an approved credit facility. Allows placing orders on credit terms without immediate payment. Has:
- Credit Limit: maximum allowed Outstanding Balance
- Payment Terms: when payment is due (Net 15/30/45/60 days)
- Outstanding Balance: current total of unpaid invoices

**Credit is assigned by admin.** New registrations start with zero credit (must pay at checkout until credit is approved).

**Not to be confused with:** Pay-at-Checkout Account (customers without credit who must pay when ordering).

---

## Outstanding Balance

The total value of unpaid invoices for a Credit Account. This is what counts against their Credit Limit.

**Formula:** Sum of all invoices that are not marked as paid.

When an invoice is paid, its amount is subtracted from Outstanding Balance, freeing up credit for new orders.

**Not to be confused with:** Credit Limit (the maximum allowed outstanding balance).

---

## Credit Limit

The maximum Outstanding Balance allowed for a Credit Account. Set per-customer by admin.

**Example:** Customer has Rs. 50,000 credit limit and Rs. 30,000 in unpaid invoices. Available credit = Rs. 20,000.

Orders that would exceed the limit are flagged for Credit Review.

---

## Credit Review

State applied to an order when it would push the customer's Outstanding Balance over their Credit Limit.

Order is placed but marked "Pending Credit Review". Admin must:
- Approve (allow temporary over-limit)
- Request payment first
- Cancel order

This handles urgent/seasonal orders without hard-blocking sales.

---

## Payment Terms

When payment for a credit order is due. Configured per Credit Account.

Standard terms:
- **Net 15:** Payment due 15 days after invoice date
- **Net 30:** Payment due 30 days after invoice date (default)
- **Net 45:** Payment due 45 days after invoice date
- **Net 60:** Payment due 60 days after invoice date

**Due date** is calculated from invoice date (which is set when order ships).

---

## Pay-at-Checkout

Payment method where customer pays in full when placing the order. Available methods:
- Razorpay (instant: UPI, cards, net banking)
- Bank transfer (manual: customer uploads proof, admin verifies)

**Any customer can use pay-at-checkout** even if they have credit. They choose at checkout.

**Not to be confused with:** COD (Cash on Delivery) - we don't offer this.

---

## Quote (Quotation)

A formal price offer created by admin for a customer. Contains:
- Line items (products, quantities, locked prices)
- Validity period (default 15 days)
- Total with GST breakdown

**Admin-initiated:** Sales team creates quotes (after phone/email inquiry).

**Conversion:** Registered customers can view quotes in their account and convert to an order with one click (prices are locked from the quote). Quotes for non-registered prospects are PDF-only.

**One-time use:** One quote converts to one order. No partial acceptance.

---

## Order

A customer's purchase request. Goes through states:

1. **Pending:** Just placed, awaiting payment confirmation (pay-at-checkout) or awaiting stock check (credit orders)
2. **Confirmed:** Payment received or credit approved, ready to process
3. **Processing:** Being picked and packed
4. **Shipped:** In transit (tracking number provided)
5. **Delivered:** Customer received goods
6. **Cancelled:** Order cancelled before shipping (terminal state)

**Not to be confused with:** Quote (which is an offer, not a purchase request).

---

## Invoice

GST-compliant document generated when an order ships. Required by Indian tax law for B2B transactions.

Contains:
- Sequential invoice number (auto-generated)
- Invoice date (ship date)
- Line items with HSN codes
- GST breakdown (CGST/SGST or IGST)
- Payment terms (for credit orders)
- Due date (invoice date + payment terms)

**For credit orders:** Invoice tracks payment status. When paid, Outstanding Balance reduces and credit becomes available.

**For pay-at-checkout orders:** Invoice is generated for record-keeping (payment already received).

---

## GST (Goods and Services Tax)

Indian tax applied to products. Rate varies by product (determined by HSN code).

**Three types:**

- **CGST + SGST:** Intra-state transactions (supplier and customer in same state). Tax split equally between central and state government. Example: 9% CGST + 9% SGST = 18% total.

- **IGST:** Inter-state transactions (supplier and customer in different states). Single integrated tax. Example: 18% IGST.

**System calculates automatically** based on:
1. Product's HSN code (determines rate)
2. Customer's state vs supplier's state (determines CGST/SGST vs IGST)

**Not to be confused with:** HSN code (which identifies the product category).

---

## GSTIN (GST Identification Number)

Unique 15-digit tax registration number. Required for:
- Our business (supplier GSTIN on all invoices)
- All B2B customers (legally required to provide during registration)

Format: State code + PAN + entity number + checksum.

Used to generate GST-compliant invoices.

---

## HSN Code (Harmonized System of Nomenclature)

International product classification code. Determines GST rate.

Examples from our inventory:
- 48181000: Toilet Paper (9% GST)
- 38221990: Antibiotic discs (2.5% GST)
- 28415090: Potassium Dichromate (9% GST)

**Each product has exactly one HSN code.**

---

## Product (SKU)

A distinct item in the catalog. Each has:
- Name/description
- HSN code
- Manufacturer/Make
- Pack size (500g, 1VL, 10 discs, etc.)
- Unit of measure
- Base price (excluding GST)
- Stock quantity
- Category/subcategory assignment
- Optional: image, specifications, low stock threshold

**Pack sizes are separate products.** Example: "Yeast Extract 500g" and "Yeast Extract 1kg" are two different SKUs with separate inventory and pricing.

**Not to be confused with:** Batch (manufacturing batch within a product's inventory).

---

## Batch Number (B.NO)

Manufacturer's production batch identifier. Important for traceability and recalls.

**We track batch info** when inventory is received (batch number, expiry date, supplier, receipt date) but **customers don't choose batches**. We fulfill using simple stock count with FIFO allocation.

Batch numbers appear on invoices/packing slips for traceability.

**Not to be confused with:** SKU (the product itself).

---

## Stock Quantity

Current available units of a product. Decreased when orders are confirmed, increased when inventory is received.

**Simple count:** We don't track batch-level inventory (each batch's quantity separately). Just total available quantity per product.

**FIFO (First In, First Out):** We fulfill from oldest stock first, managed operationally not by system.

---

## Low Stock Threshold

Per-product setting that triggers an alert when Stock Quantity falls below this number.

Default: 10 units. Configurable per product in admin panel.

**Alert mechanism:** Daily email digest + dashboard indicator showing all low-stock products.

**Not to be confused with:** Out of stock (quantity = 0, different filter).

---

## Category / Subcategory

Two-level product classification for browsing and filtering.

**Examples:**
- Lab Reagents > Culture Media
- Lab Reagents > Antibiotics
- Medical Supplies > Diagnostic Kits
- Medical Supplies > PPE
- Lab Consumables > Glassware

**Each product assigned to exactly one subcategory.**

---

## Shipping Charge

Delivery cost added to order total. Configured by admin:
- Free shipping above threshold (Rs. X)
- Flat rate below threshold

**Manual fulfillment:** Admin books courier, enters tracking number manually (no courier API integration in v1).

---

## Reorder

Feature allowing customers to quickly recreate a past order. "Reorder" button on order history adds those items to cart (customer can adjust quantities before checkout).

**Not to be confused with:** Recurring orders or auto-ship (we don't offer this).

---

## Favorites (Wishlist)

Customer's saved list of frequently-ordered products for quick access.

Separate from cart (cart is for active checkout, favorites are for future reference).

---

## User

An individual person with login credentials, belonging to a Customer Account.

**Multiple users per account are supported.** All users have equal permissions (no approval workflow in v1).

**Not to be confused with:** Customer Account (the organization).

---

## Admin

Internal user of the admin panel. Has access to:
- Product management
- Inventory receiving
- Order management
- Customer management
- Quote generation
- Invoice generation
- Payment recording
- Analytics and reports

**Single admin role in v1:** All admin users have full access (no granular permissions).
