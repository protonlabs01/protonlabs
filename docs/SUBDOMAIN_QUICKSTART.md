# Quick Start: Test Subdomain Setup

**Goal:** Set up `test.protonlabz.com` → S3 Frontend, `api-test.protonlabz.com` → EC2 Backend

---

## Option 1: Automated Setup (Recommended)

### Backend SSL (5 minutes)

1. **Add DNS record in GoDaddy FIRST:**
   ```
   Type: A
   Name: api-test
   Value: 13.203.202.132
   TTL: 600
   ```

2. **Wait 2-3 minutes for DNS propagation**, then verify:
   ```bash
   nslookup api-test.protonlabz.com
   # Should return: 13.203.202.132
   ```

3. **SSH into EC2 and run SSL setup:**
   ```bash
   # From your local machine
   scp -i protonlabs-deploy-key.pem setup-ssl-subdomain.sh ubuntu@13.203.202.132:/tmp/
   ssh -i protonlabs-deploy-key.pem ubuntu@13.203.202.132
   
   # On EC2
   chmod +x /tmp/setup-ssl-subdomain.sh
   sudo /tmp/setup-ssl-subdomain.sh
   ```

4. **Test backend:**
   ```bash
   curl https://api-test.protonlabz.com/api/health
   # Should return: {"status":"healthy"}
   ```

### Frontend CloudFront + SSL (30 minutes)

1. **Run automated setup:**
   ```bash
   ./setup-cloudfront-ssl.sh
   ```

2. **Follow the prompts:**
   - Script will request SSL certificate from AWS
   - You'll need to add a DNS validation CNAME in GoDaddy
   - Script will create CloudFront distribution
   - You'll get the CloudFront domain to add as CNAME

3. **Add final CNAME in GoDaddy:**
   ```
   Type: CNAME
   Name: test
   Value: <cloudfront-domain-from-script>
   TTL: 600
   ```

4. **Wait for CloudFront deployment (~15-20 minutes)**

5. **Update frontend and redeploy:**
   ```bash
   # Update .env.production
   echo "VITE_API_URL=https://api-test.protonlabz.com/api" > frontend/.env.production
   echo "VITE_RAZORPAY_KEY_ID=rzp_test_UC1EToPAk3Pn3I" >> frontend/.env.production
   
   # Build and deploy
   cd frontend
   npm run build
   aws s3 sync dist/ s3://protonlabs-test-frontend-2026 --delete
   ```

6. **Test frontend:**
   ```bash
   curl -I https://test.protonlabz.com
   # Should return: 200 OK with SSL
   ```

---

## Option 2: Manual Setup

Follow detailed instructions in `SUBDOMAIN_SETUP.md`

---

## Final Verification

1. **Frontend:** https://test.protonlabz.com
2. **Backend:** https://api-test.protonlabz.com/api/health
3. **Check SSL certificates in browser** (both should be valid)

---

## Update GitHub Actions

After subdomain is working, update GitHub secrets:

```bash
TEST_API_URL=https://api-test.protonlabz.com/api
```

Then update the workflow to use the new API URL in the frontend build.

---

## Troubleshooting

**DNS not resolving:**
```bash
# Check propagation
nslookup test.protonlabz.com
nslookup api-test.protonlabz.com
```

**CloudFront not serving content:**
```bash
# Wait for deployment
aws cloudfront get-distribution --id <distribution-id> --query 'Distribution.Status'

# Invalidate cache if needed
aws cloudfront create-invalidation --distribution-id <distribution-id> --paths "/*"
```

**Backend SSL issues:**
```bash
# Check certificate
ssh -i protonlabs-deploy-key.pem ubuntu@13.203.202.132
sudo certbot certificates
```

---

## Cost

- CloudFront: ~$1-5/month (depending on traffic)
- SSL Certificates: Free (Let's Encrypt + ACM)
- Total: **~$1-5/month**
