# Quick Start: Deploy Test Environment to AWS

This is a simplified guide to get your test environment running on AWS quickly.

## Prerequisites

- AWS Account
- Domain name (optional for now, can use CloudFront/EC2 URLs)
- Razorpay test account with test keys

## Step 1: Prepare AWS Console

1. **Login to AWS Console**: https://console.aws.amazon.com
2. **Select Region**: Mumbai (ap-south-1) - best for India
3. **Have credit card ready** for AWS billing

## Step 2: Create Database (RDS)

1. Go to **RDS** in AWS Console
2. Click **Create database**
3. Choose:
   - Engine: **PostgreSQL 15.x**
   - Template: **Free tier** (if eligible) or **Dev/Test**
   - DB instance identifier: `protonlabs-test-db`
   - Master username: `postgres`
   - Master password: Create strong password (save it!)
   - Instance: `db.t3.micro`
   - Storage: 20 GB
   - **Important**: Enable **Public access** for now (we'll secure later)
   - Database name: `protonlabs_test`
4. Click **Create database**
5. Wait 5-10 minutes for creation
6. **Save the endpoint URL** (looks like: `protonlabs-test-db.xxxxx.ap-south-1.rds.amazonaws.com`)

## Step 3: Create Backend Server (EC2)

1. Go to **EC2** in AWS Console
2. Click **Launch Instance**
3. Configure:
   - Name: `protonlabs-test-backend`
   - OS: **Ubuntu Server 22.04 LTS**
   - Instance type: **t3.small** (2 vCPU, 2 GB RAM)
   - Key pair: Create new → `protonlabs-test-key` → Download `.pem` file
   - Network: Create security group with:
     - SSH (22) - Your IP only
     - HTTP (80) - Anywhere
     - HTTPS (443) - Anywhere
     - Custom TCP (3000) - Anywhere (for Node.js)
   - Storage: 20 GB
4. Click **Launch instance**
5. Wait 2-3 minutes
6. **Save the Public IPv4 address**

## Step 4: Set Up Backend on EC2

### 4.1 Connect to EC2

```bash
# Download your .pem key to your computer
# Replace with your actual EC2 IP
chmod 400 protonlabs-test-key.pem
ssh -i protonlabs-test-key.pem ubuntu@YOUR_EC2_IP
```

### 4.2 Install Node.js and dependencies

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version  # Should show v20.x.x
npm --version

# Install PM2 (process manager)
sudo npm install -g pm2

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install Git
sudo apt install -y git
```

### 4.3 Clone and setup application

```bash
# Create app directory
sudo mkdir -p /var/www/protonlabs
sudo chown -R ubuntu:ubuntu /var/www/protonlabs
cd /var/www/protonlabs

# Clone repository (replace with your repo URL)
git clone https://github.com/protonlabs01/protonlabs.git .

# Go to backend
cd backend

# Install dependencies
npm install

# Create .env.test file
nano .env.test
```

**Copy this into `.env.test`** (replace with your actual values):

```env
NODE_ENV=test
PORT=3000

# Database - Use your RDS endpoint
DB_HOST=protonlabs-test-db.xxxxx.ap-south-1.rds.amazonaws.com
DB_PORT=5432
DB_NAME=protonlabs_test
DB_USER=postgres
DB_PASSWORD=YOUR_RDS_PASSWORD

# JWT - Generate random strings
JWT_SECRET=test-jwt-secret-min-32-chars-change-me-1234567890
JWT_REFRESH_SECRET=test-refresh-secret-min-32-chars-change-me-0987654321

# Razorpay Test Keys
RAZORPAY_KEY_ID=rzp_test_YOUR_TEST_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_TEST_SECRET
RAZORPAY_TEST_MODE=true

# File uploads (local for now)
UPLOAD_DIR=/var/www/protonlabs/backend/uploads

# Email (console only for test)
EMAIL_FROM=noreply@protonlabs.test
EMAIL_FROM_NAME=Proton Labs Test
ADMIN_EMAIL=admin@protonlabs.test

# Session
SESSION_SECRET=test-session-secret-min-32-chars-change-me-abcdefgh

# Frontend URL (will update after frontend deployment)
FRONTEND_URL=http://YOUR_EC2_IP
```

Save with `Ctrl+X`, then `Y`, then `Enter`.

### 4.4 Build and start backend

```bash
# Build TypeScript
npm run build

# Run database migrations
npm run migrate

# Start with PM2
NODE_ENV=test pm2 start dist/index.js --name protonlabs-backend

# Save PM2 config
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Copy and run the command it shows

# Check status
pm2 status
pm2 logs protonlabs-backend
```

### 4.5 Configure Nginx

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/protonlabs
```

**Copy this:**

```nginx
server {
    listen 80;
    server_name _;

    # Increase upload size for file uploads
    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/protonlabs /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 4.6 Test Backend

```bash
# From EC2
curl http://localhost:3000/health

# From your computer
curl http://YOUR_EC2_IP/health
```

You should see: `{"status":"healthy","database":"connected",...}`

## Step 5: Deploy Frontend to S3

### 5.1 Create S3 Bucket

1. Go to **S3** in AWS Console
2. Click **Create bucket**
3. Configure:
   - Name: `protonlabs-test-frontend` (must be globally unique)
   - Region: **ap-south-1**
   - **Uncheck** "Block all public access"
   - Acknowledge the warning
4. Click **Create bucket**

### 5.2 Enable Static Website Hosting

1. Click on your bucket
2. Go to **Properties** tab
3. Scroll to **Static website hosting**
4. Click **Edit**
5. Enable it
6. Index document: `index.html`
7. Error document: `index.html`
8. Save
9. **Save the bucket website endpoint**

### 5.3 Add Bucket Policy

1. Go to **Permissions** tab
2. Bucket Policy → Edit
3. Paste this (replace BUCKET_NAME):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::protonlabs-test-frontend/*"
    }
  ]
}
```

### 5.4 Build and Upload Frontend

**On your local machine:**

```bash
cd frontend

# Create production env file
cat > .env.production << EOF
VITE_API_URL=http://YOUR_EC2_IP/api
VITE_RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
EOF

# Build
npm run build

# Install AWS CLI if not installed
# macOS: brew install awscli
# Windows: Download from AWS website
# Linux: sudo apt install awscli

# Configure AWS CLI
aws configure
# Enter:
# - AWS Access Key ID
# - AWS Secret Access Key  
# - Default region: ap-south-1
# - Default output: json

# Upload to S3
aws s3 sync dist/ s3://protonlabs-test-frontend --delete

# Make all files public
aws s3 cp s3://protonlabs-test-frontend s3://protonlabs-test-frontend \
  --recursive --acl public-read
```

### 5.5 Test Frontend

Open your S3 website endpoint in browser:
`http://protonlabs-test-frontend.s3-website.ap-south-1.amazonaws.com`

## Step 6: Update RDS Security

1. Go to **RDS** → Your database → **Connectivity & security**
2. Click on the **Security group**
3. Edit **Inbound rules**
4. Find the PostgreSQL rule
5. Change source from **Anywhere** to your **EC2 security group**
6. Save

## Step 7: Configure GitHub Secrets

For automated deployments:

1. Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions**
2. Add these secrets:

```
TEST_EC2_HOST = YOUR_EC2_IP
TEST_EC2_SSH_KEY = (content of protonlabs-test-key.pem)
TEST_API_URL = http://YOUR_EC2_IP/api
TEST_RAZORPAY_KEY_ID = rzp_test_YOUR_KEY
TEST_S3_BUCKET = protonlabs-test-frontend
AWS_ACCESS_KEY_ID = YOUR_AWS_KEY
AWS_SECRET_ACCESS_KEY = YOUR_AWS_SECRET
```

## ✅ Done!

Your test environment is now live:

- **Frontend**: http://protonlabs-test-frontend.s3-website.ap-south-1.amazonaws.com
- **Backend API**: http://YOUR_EC2_IP/api
- **Health Check**: http://YOUR_EC2_IP/health

## Next Steps

1. Set up custom domain + SSL (CloudFront + Route53)
2. Set up CloudWatch monitoring
3. Configure automated backups
4. Set up CloudFront CDN for better performance
5. Deploy production environment

## Troubleshooting

### Backend not starting
```bash
pm2 logs protonlabs-backend
pm2 restart protonlabs-backend
```

### Database connection failed
- Check RDS security group allows EC2
- Verify DB credentials in .env.test
- Test connection: `telnet YOUR_RDS_ENDPOINT 5432`

### Frontend shows blank page
- Check browser console for errors
- Verify VITE_API_URL is correct
- Check S3 bucket policy is public

## Cost Management

**Approximate monthly cost for test environment:**
- RDS db.t3.micro: $15
- EC2 t3.small: $15  
- S3 storage + transfer: $5
- **Total: ~$35/month**

**To stop (and save costs):**
- Stop EC2 instance: AWS Console → EC2 → Select instance → Stop
- Stop RDS: RDS → Select DB → Stop (can be stopped for 7 days)
