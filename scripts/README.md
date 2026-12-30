# Deployment Scripts

This directory contains scripts for deploying and configuring the ProtonLabs test environment on AWS.

## Scripts Overview

### `deploy-frontend.sh`

Builds and deploys the React frontend to AWS S3.

**Prerequisites:**
- AWS CLI configured with credentials
- S3 bucket: `protonlabs-test-frontend-2026`
- Node.js 20+

**Usage:**
```bash
./scripts/deploy-frontend.sh
```

**What it does:**
1. Builds frontend with production environment variables
2. Syncs dist/ to S3 bucket
3. Deletes removed files from S3

---

### `setup-backend-ec2.sh`

Initial setup script for EC2 instance running the Node.js backend.

**Prerequisites:**
- Ubuntu EC2 instance (t3.micro or larger)
- SSH access to EC2
- Security groups: ports 22, 80, 443, 3000

**Usage:**
```bash
# SSH to EC2 first
ssh -i your-key.pem ubuntu@<ec2-ip>

# Then run setup
sudo ./setup-backend-ec2.sh
```

**What it does:**
1. Installs Node.js 20
2. Installs PM2 process manager
3. Installs and configures Nginx
4. Clones repository
5. Configures environment variables
6. Starts backend with PM2

**Note:** This is a one-time setup. For updates, use GitHub Actions deployment.

---

### `setup-ssl-subdomain.sh`

Configures SSL certificate for backend API subdomain using Let's Encrypt.

**Prerequisites:**
- Domain DNS configured: `api-test.protonlabz.com` → EC2 IP
- Nginx installed
- Certbot available

**Usage:**
```bash
# Run on EC2
sudo ./setup-ssl-subdomain.sh
```

**What it does:**
1. Installs Certbot
2. Requests Let's Encrypt SSL certificate
3. Configures Nginx with HTTPS
4. Sets up automatic certificate renewal

**Domain:** `api-test.protonlabz.com`

---

### `setup-cloudfront-ssl.sh`

**Status:** ⚠️ Requires AWS account verification

Automates CloudFront distribution setup with ACM SSL certificate.

**Prerequisites:**
- AWS account verified for CloudFront
- Domain: `protonlabz.com` in Route53 or external DNS
- ACM certificate in us-east-1

**Usage:**
```bash
./scripts/setup-cloudfront-ssl.sh
```

**What it does:**
1. Requests SSL certificate from ACM
2. Waits for DNS validation
3. Creates CloudFront distribution
4. Configures custom domain
5. Sets up error pages for SPA routing

**Note:** Currently blocked by AWS account verification. Ticket raised with AWS Support.

---

## Environment-Specific Notes

### Test Environment
- **Region:** ap-south-1 (Mumbai)
- **EC2:** 13.203.202.132
- **S3 Bucket:** protonlabs-test-frontend-2026
- **RDS:** protonlabs-test-db.cngqk0eyoif7.ap-south-1.rds.amazonaws.com

### Production Environment
- Not yet configured
- Will use separate AWS resources
- Domain: `protonlabz.com` (main)

---

## Security Notes

⚠️ **Important:**
- Never commit `.pem` SSH keys to git
- Keep AWS credentials secure
- Use IAM roles where possible
- Rotate secrets regularly
- SSL certificates auto-renew via Certbot

---

## Troubleshooting

### Script Permission Denied
```bash
chmod +x scripts/*.sh
```

### AWS CLI Not Found
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### DNS Propagation
Wait 5-10 minutes after changing DNS records before running SSL setup.

Check propagation:
```bash
nslookup api-test.protonlabz.com
```

---

## Future Improvements

- [ ] Add production deployment scripts
- [ ] Automate EC2 provisioning with Terraform
- [ ] Add rollback scripts
- [ ] Database backup/restore scripts
- [ ] Health check monitoring scripts
