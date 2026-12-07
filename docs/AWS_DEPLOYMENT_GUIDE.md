# AWS Deployment Guide - ProtonLabs

This guide covers deploying ProtonLabs to AWS with separate **Test** and **Production** environments.

## Architecture Overview

### Test Environment
- **Domain**: test.protonlabs.com (or test subdomain)
- **Database**: RDS PostgreSQL (small instance)
- **Backend**: EC2 t3.small or ECS Fargate
- **Frontend**: S3 + CloudFront
- **File Storage**: S3 bucket
- **Email**: AWS SES (sandbox mode)
- **Cost**: ~$50-80/month

### Production Environment
- **Domain**: protonlabs.com
- **Database**: RDS PostgreSQL (production grade)
- **Backend**: EC2 t3.medium or ECS Fargate with auto-scaling
- **Frontend**: S3 + CloudFront
- **File Storage**: S3 bucket with lifecycle policies
- **Email**: AWS SES (production mode)
- **Cost**: ~$150-250/month

---

## Prerequisites

1. **AWS Account** with billing enabled
2. **AWS CLI** installed and configured
3. **Domain name** (for SSL certificates)
4. **GitHub repository** access
5. **Razorpay account** (test keys ready)

---

## Part 1: AWS Account Setup

### 1.1 Create IAM User for Deployment

```bash
# Create IAM user with programmatic access
aws iam create-user --user-name protonlabs-deployer

# Attach required policies
aws iam attach-user-policy \
  --user-name protonlabs-deployer \
  --policy-arn arn:aws:iam::aws:policy/AmazonEC2FullAccess

aws iam attach-user-policy \
  --user-name protonlabs-deployer \
  --policy-arn arn:aws:iam::aws:policy/AmazonRDSFullAccess

aws iam attach-user-policy \
  --user-name protonlabs-deployer \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

aws iam attach-user-policy \
  --user-name protonlabs-deployer \
  --policy-arn arn:aws:iam::aws:policy/CloudFrontFullAccess

# Create access keys
aws iam create-access-key --user-name protonlabs-deployer
```

**Save the Access Key ID and Secret Access Key** - you'll need them for GitHub Actions.

### 1.2 Configure AWS Region

We'll use **ap-south-1 (Mumbai)** for India-based deployment.

---

## Part 2: Test Environment Setup

### 2.1 Create VPC and Networking

```bash
# Create VPC
aws ec2 create-vpc \
  --cidr-block 10.0.0.0/16 \
  --region ap-south-1 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=protonlabs-test-vpc}]'

# Note the VPC ID from output, then create subnets
VPC_ID="vpc-xxxxxxxxx"

# Public subnet (for EC2/ALB)
aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 10.0.1.0/24 \
  --availability-zone ap-south-1a \
  --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=protonlabs-test-public-1a}]'

# Private subnet (for RDS)
aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 10.0.2.0/24 \
  --availability-zone ap-south-1a \
  --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=protonlabs-test-private-1a}]'

# Private subnet in different AZ (RDS requires 2 AZs)
aws ec2 create-subnet \
  --vpc-id $VPC_ID \
  --cidr-block 10.0.3.0/24 \
  --availability-zone ap-south-1b \
  --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=protonlabs-test-private-1b}]'

# Create Internet Gateway
aws ec2 create-internet-gateway \
  --tag-specifications 'ResourceType=internet-gateway,Tags=[{Key=Name,Value=protonlabs-test-igw}]'

IGW_ID="igw-xxxxxxxxx"

# Attach to VPC
aws ec2 attach-internet-gateway \
  --internet-gateway-id $IGW_ID \
  --vpc-id $VPC_ID
```

### 2.2 Create RDS PostgreSQL Database

```bash
# Create DB subnet group
aws rds create-db-subnet-group \
  --db-subnet-group-name protonlabs-test-db-subnet \
  --db-subnet-group-description "ProtonLabs Test DB Subnet Group" \
  --subnet-ids subnet-xxxxxxxx subnet-yyyyyyyy \
  --region ap-south-1

# Create security group for RDS
aws ec2 create-security-group \
  --group-name protonlabs-test-rds-sg \
  --description "Security group for ProtonLabs Test RDS" \
  --vpc-id $VPC_ID

RDS_SG_ID="sg-xxxxxxxxx"

# Allow PostgreSQL from EC2 security group (we'll create EC2 SG next)
aws ec2 authorize-security-group-ingress \
  --group-id $RDS_SG_ID \
  --protocol tcp \
  --port 5432 \
  --source-group $EC2_SG_ID

# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier protonlabs-test-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.3 \
  --master-username postgres \
  --master-user-password 'YourSecurePassword123!' \
  --allocated-storage 20 \
  --db-subnet-group-name protonlabs-test-db-subnet \
  --vpc-security-group-ids $RDS_SG_ID \
  --backup-retention-period 7 \
  --no-publicly-accessible \
  --region ap-south-1 \
  --tags Key=Environment,Value=test Key=Project,Value=protonlabs
```

**Wait 5-10 minutes for RDS to be available.**

```bash
# Get DB endpoint
aws rds describe-db-instances \
  --db-instance-identifier protonlabs-test-db \
  --query 'DBInstances[0].Endpoint.Address' \
  --output text
```

### 2.3 Create S3 Buckets

```bash
# Frontend bucket
aws s3 mb s3://protonlabs-test-frontend --region ap-south-1

# Configure for static website hosting
aws s3 website s3://protonlabs-test-frontend \
  --index-document index.html \
  --error-document index.html

# File uploads bucket
aws s3 mb s3://protonlabs-test-uploads --region ap-south-1

# Documents bucket
aws s3 mb s3://protonlabs-test-documents --region ap-south-1
```

### 2.4 Set Up EC2 for Backend

```bash
# Create security group for EC2
aws ec2 create-security-group \
  --group-name protonlabs-test-backend-sg \
  --description "Security group for ProtonLabs Test Backend" \
  --vpc-id $VPC_ID

EC2_SG_ID="sg-yyyyyyyyy"

# Allow HTTP (80)
aws ec2 authorize-security-group-ingress \
  --group-id $EC2_SG_ID \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

# Allow HTTPS (443)
aws ec2 authorize-security-group-ingress \
  --group-id $EC2_SG_ID \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0

# Allow SSH (22) from your IP only
aws ec2 authorize-security-group-ingress \
  --group-id $EC2_SG_ID \
  --protocol tcp \
  --port 22 \
  --cidr YOUR_IP_ADDRESS/32

# Allow Node.js app (3000)
aws ec2 authorize-security-group-ingress \
  --group-id $EC2_SG_ID \
  --protocol tcp \
  --port 3000 \
  --cidr 0.0.0.0/0

# Create key pair for SSH
aws ec2 create-key-pair \
  --key-name protonlabs-test-key \
  --query 'KeyMaterial' \
  --output text > protonlabs-test-key.pem

chmod 400 protonlabs-test-key.pem

# Launch EC2 instance (Ubuntu 22.04 LTS)
aws ec2 run-instances \
  --image-id ami-0f58b397bc5c1f2e8 \
  --instance-type t3.small \
  --key-name protonlabs-test-key \
  --security-group-ids $EC2_SG_ID \
  --subnet-id $PUBLIC_SUBNET_ID \
  --associate-public-ip-address \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=protonlabs-test-backend},{Key=Environment,Value=test}]' \
  --user-data file://ec2-user-data.sh
```

### 2.5 EC2 User Data Script

Create `ec2-user-data.sh`:

```bash
#!/bin/bash
set -e

# Update system
apt-get update
apt-get upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# Install Nginx
apt-get install -y nginx

# Install PM2 globally
npm install -g pm2

# Install Git
apt-get install -y git

# Create app directory
mkdir -p /var/www/protonlabs
chown -R ubuntu:ubuntu /var/www/protonlabs

# Configure Nginx as reverse proxy
cat > /etc/nginx/sites-available/protonlabs <<'EOF'
server {
    listen 80;
    server_name _;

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
    }
}
EOF

ln -s /etc/nginx/sites-available/protonlabs /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
systemctl enable nginx

echo "EC2 setup complete!"
```

### 2.6 Set Up CloudFront for Frontend

```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --origin-domain-name protonlabs-test-frontend.s3.ap-south-1.amazonaws.com \
  --default-root-object index.html

# Note the CloudFront domain name from output
```

### 2.7 Configure AWS SES for Email

```bash
# Verify sender email
aws ses verify-email-identity \
  --email-address noreply@protonlabs.com \
  --region ap-south-1

# Check verification status
aws ses get-identity-verification-attributes \
  --identities noreply@protonlabs.com \
  --region ap-south-1

# Create SMTP credentials
aws iam create-user --user-name protonlabs-ses-smtp
aws iam create-access-key --user-name protonlabs-ses-smtp

# Attach SES sending policy
aws iam attach-user-policy \
  --user-name protonlabs-ses-smtp \
  --policy-arn arn:aws:iam::aws:policy/AmazonSESFullAccess
```

---

## Part 3: Deploy Backend to EC2

### 3.1 SSH into EC2 and Deploy

```bash
# Get EC2 public IP
EC2_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=protonlabs-test-backend" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text)

# SSH into EC2
ssh -i protonlabs-test-key.pem ubuntu@$EC2_IP

# On EC2: Clone repository
cd /var/www/protonlabs
git clone https://github.com/protonlabs01/protonlabs.git .

# Create .env.test file
cat > backend/.env.test <<'EOF'
NODE_ENV=test
PORT=3000

# Database (use RDS endpoint)
DB_HOST=your-rds-endpoint.rds.amazonaws.com
DB_PORT=5432
DB_NAME=protonlabs_test
DB_USER=postgres
DB_PASSWORD=YourSecurePassword123!

# JWT
JWT_SECRET=test-jwt-secret-change-me
JWT_REFRESH_SECRET=test-refresh-secret-change-me

# Razorpay Test
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_test_secret
RAZORPAY_TEST_MODE=true

# AWS S3
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET_PRODUCTS=protonlabs-test-uploads
S3_BUCKET_DOCUMENTS=protonlabs-test-documents
S3_BUCKET_UPLOADS=protonlabs-test-uploads

# Email (SES)
EMAIL_FROM=noreply@protonlabs.com
EMAIL_FROM_NAME=Proton Labs Test
AWS_SES_HOST=email-smtp.ap-south-1.amazonaws.com
AWS_SES_PORT=587
AWS_SES_ACCESS_KEY=your_ses_key
AWS_SES_SECRET_KEY=your_ses_secret
ADMIN_EMAIL=admin@protonlabs.com

# Session
SESSION_SECRET=test-session-secret-change-me

# Frontend URL
FRONTEND_URL=https://your-cloudfront-domain.cloudfront.net
EOF

# Install dependencies and build
cd backend
npm install
npm run build

# Run database migrations
npm run migrate

# Start with PM2
NODE_ENV=test pm2 start dist/index.js --name protonlabs-backend
pm2 save
pm2 startup

# Check status
pm2 status
pm2 logs protonlabs-backend
```

---

## Part 4: Deploy Frontend to S3

```bash
# On local machine, build frontend with test API URL
cd frontend

# Create .env.production file
cat > .env.production <<'EOF'
VITE_API_URL=http://your-ec2-ip:3000/api
VITE_RAZORPAY_KEY_ID=rzp_test_your_key
EOF

# Build
npm run build

# Deploy to S3
aws s3 sync dist/ s3://protonlabs-test-frontend --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

---

## Part 5: GitHub Actions CI/CD (Automated Deployment)

Will create in next step...

---

## Quick Reference

### Test Environment URLs
- **Frontend**: https://your-cloudfront-domain.cloudfront.net
- **Backend API**: http://your-ec2-ip:3000/api
- **Database**: your-rds-endpoint.rds.amazonaws.com:5432

### AWS Services Used
- RDS PostgreSQL: `protonlabs-test-db`
- EC2: `protonlabs-test-backend`
- S3: `protonlabs-test-frontend`, `protonlabs-test-uploads`
- CloudFront: Distribution ID
- SES: noreply@protonlabs.com

### Cost Estimate (Test Environment)
- RDS db.t3.micro: ~$15/month
- EC2 t3.small: ~$15/month
- S3 storage: ~$3/month
- CloudFront: ~$10/month
- Data transfer: ~$10/month
- **Total: ~$50-60/month**

---

## Next Steps

1. ✅ Set up AWS infrastructure
2. ⏳ Configure GitHub Actions for automated deployment
3. ⏳ Set up custom domain and SSL certificate
4. ⏳ Configure monitoring and logging
5. ⏳ Set up production environment (similar steps)
