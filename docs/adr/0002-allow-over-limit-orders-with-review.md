# ADR 0002: Allow Over-Limit Orders With Admin Review

**Status:** Accepted

**Date:** 2026-11-25

**Deciders:** Ankit Saini, Development Team

---

## Context

Credit Accounts have a Credit Limit - the maximum Outstanding Balance allowed. When a customer tries to place an order that would push them over their limit, we must decide what happens.

**Example scenario:**
- Customer has Rs. 50,000 credit limit
- Currently Rs. 45,000 in unpaid invoices (Outstanding Balance)
- Available credit: Rs. 5,000
- Customer tries to order Rs. 10,000 worth of products

Three approaches considered:

### Option A: Hard Block
Prevent order submission. Show error: "Insufficient credit. Available: Rs. 5,000. Required: Rs. 10,000."

Customer must either:
- Pay down existing invoices first
- Reduce order size
- Contact sales for credit increase

### Option B: Soft Limit (Allow All)
Accept order regardless of limit. Credit limit is advisory only. Admin sees alert but order proceeds normally.

### Option C: Allow With Review
Accept order but flag it. Order placed in "Pending Credit Review" state. Admin must explicitly:
- Approve (temporary over-limit)
- Request payment first
- Cancel order

---

## Decision

**We will allow over-limit orders with mandatory admin review (Option C).**

Orders that exceed available credit are accepted but marked "Pending Credit Review". Admin must take action before order can proceed to fulfillment.

---

## Rationale

**Why not Hard Block (Option A):**

1. **Lost Sales:** Institutional buyers often have urgent needs (lab running low on reagent, hospital emergency). Hard blocking a trusted customer during urgent restock creates friction and lost revenue.

2. **Seasonal Variance:** Regular customers may need extra capacity during peak usage periods. Sales relationship trumps rigid limits.

3. **Bad UX for Good Customers:** Customer has been buying for years, always pays, but suddenly blocked mid-order because of timing (invoice not yet paid but not overdue). Frustrating experience.

**Why not Soft Limit (Option B):**

1. **Credit Risk:** Automatically allowing unlimited over-limit orders removes all credit control. Customers could accumulate dangerous debt levels.

2. **No Decision Point:** Admin may not notice orders going far over limit until it's too late (goods shipped, customer now owes much more than credit policy allows).

3. **Inconsistent Enforcement:** If limit means nothing, why have it? Sales team loses leverage in credit discussions.

**Why Review Works:**

1. **Sales Flexibility:** Urgent orders can be approved immediately while maintaining visibility and control.

2. **Risk Awareness:** Every over-limit order is a conscious decision. Admin sees the full context (how much over, customer's payment history, order details) and can judge appropriately.

3. **Customer Relationship:** Customer isn't rudely blocked, but we don't automatically take on unbounded risk either. Middle ground preserves both business relationship and financial prudence.

4. **Teachable Moment:** For customers repeatedly going over-limit, admin can use review as trigger to discuss permanent credit increase rather than reacting with hard block.

---

## Consequences

**Positive:**
- Flexible response to urgent customer needs
- Maintains credit oversight and risk management
- Better customer experience than hard blocking
- Creates explicit decision point for risk evaluation

**Negative:**
- Requires admin action on every over-limit order (operational burden)
- Could create bottleneck if admin not available quickly
- Order sits in limbo until reviewed (not immediately confirmed)

**Mitigation:**
- Dashboard prominently shows orders needing credit review
- Email alerts to admin when credit review needed
- SLA: respond to credit reviews within 2 hours during business hours
- Monitor frequency: if same customer repeatedly needs review, proactively increase their limit

**Future Enhancement:**
- Auto-approve over-limit orders within tolerance (e.g., allow 10% over-limit automatically for customers with good payment history)
- Different thresholds per customer based on payment track record
- Weekend/after-hours auto-approval rules for trusted customers

---

## Related Decisions

- Credit limit is based on Outstanding Balance (ADR 0003) - defines what counts against the limit
- Payment terms are configurable per customer - affects when credit becomes available
