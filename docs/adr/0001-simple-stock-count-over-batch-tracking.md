# ADR 0001: Simple Stock Count Over Batch-Level Inventory Tracking

**Status:** Accepted

**Date:** 2026-11-25

**Deciders:** Ankit Saini, Development Team

---

## Context

Chemical products are manufactured in batches, each with:
- Unique batch number (B.NO)
- Expiry date
- Production date
- Supplier information

For compliance and traceability, batch information must be recorded. The question is: **at what level do we track inventory in the system?**

Two approaches considered:

### Option A: Batch-Level Inventory Tracking
Track each batch separately in inventory:
- When stock is received, create inventory record per batch (batch number, expiry, quantity)
- When order is fulfilled, allocate from specific batches (FIFO by expiry)
- System knows exactly which batch was shipped to which customer
- Real-time visibility into aging stock and expiry management

### Option B: Simple Stock Count with Batch Recording
Track total quantity per product:
- Record batch information when stock is received (for records/auditing)
- Maintain simple stock count (total available units)
- FIFO allocation managed operationally during pick/pack
- Batch numbers recorded on invoice/packing slip manually during fulfillment

---

## Decision

**We will use Simple Stock Count (Option B) for v1.**

Inventory is tracked as a single quantity per product SKU. Batch information is recorded when stock is received but not tied to specific units in inventory.

---

## Rationale

**Why this is acceptable:**

1. **Operational Reality:** Physical FIFO is enforced at warehouse level during pick/pack. Warehouse staff naturally pick oldest stock first (it's physically in front). System enforcement adds minimal value.

2. **Traceability Preserved:** Batch numbers are still captured:
   - On goods received notes (admin records batch info when stock arrives)
   - On invoices/packing slips (manual entry during fulfillment)
   - This satisfies regulatory requirements for recalls

3. **Customer Expectations:** B2B customers ordering "1000 Amikacin discs" don't choose batches. They trust supplier to provide non-expired, properly stored product. Batch info on invoice is sufficient for their audit trail.

4. **Complexity vs Value:** Batch-level tracking requires:
   - Complex allocation logic during order fulfillment
   - Handling partial batch consumption
   - Expiry date management and alerts per batch
   - Admin UI complexity (stock receive, stock adjustments, transfers)
   
   For a business starting with 100 customers and 1000 products, this complexity delivers minimal incremental value over simple stock count + manual batch recording.

**When to revisit:**

- Regulatory requirement changes (e.g., government mandates electronic batch tracking)
- Frequent recalls requiring system-level batch traceability
- Scale reaches point where manual FIFO breaks down (multiple warehouses, high volume)
- Customer demand for batch selection at order time

---

## Consequences

**Positive:**
- Simpler data model and faster implementation
- Easier admin operations (less training required)
- Lower maintenance burden
- Adequate for compliance and customer needs

**Negative:**
- Cannot generate automated reports like "oldest batch in inventory"
- Cannot auto-alert on approaching expiry dates per batch
- Batch-to-customer traceability requires manual lookup (invoice records)
- Switching to batch-level tracking later requires data migration

**Mitigation:**
- Document batch information thoroughly when receiving stock
- Implement strong operational procedures for FIFO enforcement
- Keep batch numbers on all invoices/packing slips
- Build with database schema that can accommodate batch tracking later (don't paint into corner)

---

## Related Decisions

- Product pack sizes are separate SKUs (ADR 0002) - this simplifies stock counting further
- Invoice generation includes batch number field for manual entry (future ADR)
