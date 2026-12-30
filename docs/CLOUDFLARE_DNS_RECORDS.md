# Cloudflare DNS Records for protonlabz.com

## Required DNS Records

### 1. Backend API (Existing - should be imported from GoDaddy)
```
Type: A
Name: api-test
Target: 13.203.202.132
Proxy: DNS only (gray cloud)
TTL: Auto
```

### 2. Frontend Test Environment (NEW - Add this)
```
Type: CNAME
Name: test
Target: protonlabs-test-frontend-2026.s3-website.ap-south-1.amazonaws.com
Proxy: Proxied (orange cloud) ✅ IMPORTANT
TTL: Auto
```

### 3. SSL Certificate Validation (Existing - keep if present)
```
Type: CNAME
Name: _e3b4b69043090a0a369d18ed20b1f2d0.test
Target: _a10458ffa3345e7ee75de044d5e0568d.wzccmgtwzk.acm-validations.aws.
Proxy: DNS only (gray cloud)
TTL: Auto
```

---

## Important Settings

### DNS Records
- **api-test**: MUST be **DNS only** (gray cloud) - direct to EC2
- **test**: MUST be **Proxied** (orange cloud) - through Cloudflare CDN

### SSL/TLS Mode
Go to: SSL/TLS → Overview
- Select: **Flexible**
  - Visitor → Cloudflare: HTTPS (encrypted)
  - Cloudflare → S3: HTTP (S3 static website doesn't support HTTPS)

---

## Verification After Setup

**Frontend:**
```bash
curl -I https://test.protonlabz.com
# Should return: 200 OK with Cloudflare headers
```

**Backend:**
```bash
curl https://api-test.protonlabz.com/health
# Should return: {"status":"healthy","database":"connected"}
```

---

## Notes

- DNS propagation: 5-15 minutes after nameserver change
- Cloudflare SSL: Active immediately after nameserver change
- Orange cloud = Proxied through Cloudflare (CDN + SSL + DDoS protection)
- Gray cloud = DNS only (direct connection, no Cloudflare proxy)
