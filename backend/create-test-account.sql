-- Create Test Customer Account
-- Email: test@protonlabs.com
-- Password: password123
-- Organization: Test Hospital
-- Status: Approved with Credit Account

-- Step 1: Create the user account
INSERT INTO users (email, password_hash, role, is_active)
VALUES (
  'test@protonlabs.com',
  '$2b$12$HTUK8Pz8pbtPkDfoymheO.2oKAW9foNJgWFpEN3WrF5AIH9o.uCv.',
  'customer',
  true
)
ON CONFLICT (email) DO UPDATE
SET password_hash = EXCLUDED.password_hash,
    is_active = true
RETURNING id;

-- Step 2: Create the customer record (use the user_id from above)
-- If running this script manually, replace <user_id> with the actual user ID
INSERT INTO customers (
  user_id,
  organization_name,
  contact_person_name,
  email,
  phone,
  gstin,
  billing_address,
  status,
  has_credit
)
SELECT
  u.id,
  'Test Hospital',
  'Test User',
  'test@protonlabs.com',
  '9876543210',
  '29ABCDE1234F1Z5',
  jsonb_build_object(
    'line1', '123 Test Street',
    'line2', 'Medical District',
    'city', 'Mumbai',
    'state', 'Maharashtra',
    'pincode', '400001'
  ),
  'approved',
  true
FROM users u
WHERE u.email = 'test@protonlabs.com'
ON CONFLICT (user_id) DO UPDATE
SET status = 'approved',
    has_credit = true,
    organization_name = EXCLUDED.organization_name,
    contact_person_name = EXCLUDED.contact_person_name,
    phone = EXCLUDED.phone,
    gstin = EXCLUDED.gstin,
    billing_address = EXCLUDED.billing_address
RETURNING id;

-- Step 3: Create credit account (optional - with ₹50,000 credit limit)
INSERT INTO credit_accounts (
  customer_id,
  credit_limit,
  available_credit,
  outstanding_balance,
  payment_terms
)
SELECT
  c.id,
  50000.00,
  50000.00,
  0.00,
  'net_30'
FROM customers c
WHERE c.email = 'test@protonlabs.com'
ON CONFLICT (customer_id) DO UPDATE
SET credit_limit = 50000.00,
    available_credit = 50000.00,
    outstanding_balance = 0.00,
    payment_terms = 'net_30';

-- Verification query
SELECT
  u.id as user_id,
  u.email,
  u.role,
  u.is_active,
  c.id as customer_id,
  c.organization_name,
  c.status,
  c.has_credit,
  ca.credit_limit,
  ca.available_credit
FROM users u
LEFT JOIN customers c ON c.user_id = u.id
LEFT JOIN credit_accounts ca ON ca.customer_id = c.id
WHERE u.email = 'test@protonlabs.com';
