# Environment Configuration

This project uses three environment configurations:

## 1. Development (Local)
**File:** `.env.development`
- For local development
- Uses test Razorpay keys
- Local PostgreSQL database
- File uploads to local storage

## 2. Test
**File:** `.env.test`
- For running automated tests
- Uses test Razorpay keys
- Separate test database
- Email sending disabled

## 3. Production
**File:** `.env.production`
- For production deployment
- Uses live Razorpay keys
- Production database
- AWS S3 for file uploads
- AWS SES for emails

## Environment Loading

The backend automatically loads the correct environment file based on `NODE_ENV`:
- `NODE_ENV=development` → loads `.env.development`
- `NODE_ENV=test` → loads `.env.test`
- `NODE_ENV=production` → loads `.env.production`

## Razorpay Setup

### Test Mode (Development & Test)
1. Sign up at https://dashboard.razorpay.com/signup
2. Go to Settings → API Keys → Generate Test Keys
3. Copy the test keys (they start with `rzp_test_`)
4. Add to `.env.development` and `.env.test`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxx
   RAZORPAY_TEST_MODE=true
   ```

### Live Mode (Production)
1. Complete KYC verification on Razorpay dashboard
2. Go to Settings → API Keys → Generate Live Keys
3. Copy the live keys (they start with `rzp_live_`)
4. Add to `.env.production`:
   ```
   RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxx
   RAZORPAY_TEST_MODE=false
   ```

## Setup Instructions

1. **Copy the template for your environment:**
   ```bash
   # For development
   cp .env.example .env.development
   
   # For test
   cp .env.example .env.test
   
   # For production
   cp .env.example .env.production
   ```

2. **Fill in your actual credentials** in each file

3. **Start with the correct environment:**
   ```bash
   # Development
   NODE_ENV=development npm run dev
   
   # Test
   NODE_ENV=test npm test
   
   # Production
   NODE_ENV=production npm start
   ```

## Current Status

- ⚠️ Razorpay credentials not configured yet
- Until configured, online payments will show test mode warnings
- Credit and bank transfer payments work without Razorpay

## Security Notes

- **Never commit** `.env.development`, `.env.test`, or `.env.production` files
- Keep production credentials secure
- Rotate secrets regularly
- Use different secrets for each environment
