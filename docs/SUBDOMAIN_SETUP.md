# Test Environment Subdomain Setup

Domain: `protonlabz.com` (GoDaddy)

## Subdomain Structure

- Frontend: `test.protonlabz.com`
- Backend API: `api-test.protonlabz.com`

---

## Step 1: GoDaddy DNS Configuration

Log into GoDaddy DNS Management and add these records:

```
Type    Name        Value                           TTL
A       api-test    13.203.202.132                  600
CNAME   test        <cloudfront-domain>             600
```

> **Note:** We'll get the CloudFront domain in Step 3

---

## Step 2: Backend SSL Setup (EC2)

SSH into EC2 and run the SSL setup script:

```bash
# Copy script to EC2
scp -i protonlabs-deploy-key.pem setup-ssl-subdomain.sh ubuntu@13.203.202.132:/tmp/

# SSH into EC2
ssh -i protonlabs-deploy-key.pem ubuntu@13.203.202.132

# Run script
chmod +x /tmp/setup-ssl-subdomain.sh
sudo /tmp/setup-ssl-subdomain.sh
```

This will:
- Install Certbot and get Let's Encrypt SSL certificate
- Configure Nginx for HTTPS
- Enable auto-renewal

**IMPORTANT:** Add the DNS A record BEFORE running this script!

---

## Step 3: Frontend CloudFront + SSL Setup

### 3.1 Request SSL Certificate (AWS Certificate Manager)

```bash
# Request certificate for test.protonlabz.com in us-east-1 (required for CloudFront)
aws acm request-certificate \
  --domain-name test.protonlabz.com \
  --validation-method DNS \
  --region us-east-1

# Get certificate ARN and validation CNAME
aws acm describe-certificate \
  --certificate-arn <certificate-arn> \
  --region us-east-1
```

Add the DNS validation CNAME record in GoDaddy (from ACM output).

Wait for certificate status to be "ISSUED" (~5 minutes):
```bash
aws acm describe-certificate \
  --certificate-arn <certificate-arn> \
  --region us-east-1 \
  --query 'Certificate.Status'
```

### 3.2 Create CloudFront Distribution

```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --origin-domain-name protonlabs-test-frontend-2026.s3-website.ap-south-1.amazonaws.com \
  --default-root-object index.html \
  --distribution-config '{
    "CallerReference": "test-protonlabz-'$(date +%s)'",
    "Comment": "ProtonLabs Test Environment",
    "Enabled": true,
    "Origins": {
      "Quantity": 1,
      "Items": [{
        "Id": "S3-protonlabs-test",
        "DomainName": "protonlabs-test-frontend-2026.s3-website.ap-south-1.amazonaws.com",
        "CustomOriginConfig": {
          "HTTPPort": 80,
          "HTTPSPort": 443,
          "OriginProtocolPolicy": "http-only"
        }
      }]
    },
    "DefaultCacheBehavior": {
      "TargetOriginId": "S3-protonlabs-test",
      "ViewerProtocolPolicy": "redirect-to-https",
      "AllowedMethods": {
        "Quantity": 2,
        "Items": ["GET", "HEAD"]
      },
      "ForwardedValues": {
        "QueryString": false,
        "Cookies": {"Forward": "none"}
      },
      "MinTTL": 0,
      "DefaultTTL": 86400,
      "MaxTTL": 31536000,
      "Compress": true
    },
    "CustomErrorResponses": {
      "Quantity": 1,
      "Items": [{
        "ErrorCode": 404,
        "ResponsePagePath": "/index.html",
        "ResponseCode": "200",
        "ErrorCachingMinTTL": 300
      }]
    },
    "Aliases": {
      "Quantity": 1,
      "Items": ["test.protonlabz.com"]
    },
    "ViewerCertificate": {
      "ACMCertificateArn": "<certificate-arn>",
      "SSLSupportMethod": "sni-only",
      "MinimumProtocolVersion": "TLSv1.2_2021"
    }
  }'
```

**OR use the automated script below.**

### 3.3 Add CloudFront CNAME to GoDaddy

Get CloudFront domain:
```bash
aws cloudfront list-distributions \
  --query 'DistributionList.Items[?Comment==`ProtonLabs Test Environment`].DomainName' \
  --output text
```

Add CNAME in GoDaddy:
```
Type    Name    Value                               TTL
CNAME   test    d1234abcd5678.cloudfront.net.      600
```

---

## Step 4: Update Frontend Environment

Update `frontend/.env.production`:

```bash
VITE_API_URL=https://api-test.protonlabz.com/api
VITE_RAZORPAY_KEY_ID=rzp_test_UC1EToPAk3Pn3I
```

Rebuild and deploy frontend:
```bash
cd frontend
npm run build
aws s3 sync dist/ s3://protonlabs-test-frontend-2026 --delete
```

---

## Step 5: Update GitHub Actions Secrets

Update in GitHub repository settings:

```
TEST_API_URL=https://api-test.protonlabz.com/api
```

---

## Verification

After DNS propagation (5-10 minutes):

**Frontend:**
```bash
curl -I https://test.protonlabz.com
# Should return 200 with SSL
```

**Backend:**
```bash
curl https://api-test.protonlabz.com/api/health
# Should return: {"status":"healthy"}
```

**Browser:**
- https://test.protonlabz.com
- Check SSL certificate (should show Let's Encrypt + AWS Certificate Manager)

---

## Troubleshooting

### DNS not resolving
```bash
# Check DNS propagation
nslookup test.protonlabz.com
nslookup api-test.protonlabz.com

# Or use online tool: https://dnschecker.org
```

### SSL certificate issues
```bash
# Backend - check certificate
sudo certbot certificates

# Frontend - check ACM certificate status
aws acm describe-certificate --certificate-arn <arn> --region us-east-1
```

### CloudFront not serving latest content
```bash
# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id <distribution-id> \
  --paths "/*"
```

---

## Cost Estimate (Monthly)

- **CloudFront:** ~$1-5 (depending on traffic)
- **ACM SSL:** Free
- **Let's Encrypt SSL:** Free
- **DNS (GoDaddy):** Included with domain

Total additional cost: **~$1-5/month**
