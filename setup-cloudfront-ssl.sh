#!/bin/bash
set -e

# Configuration
DOMAIN="test.protonlabz.com"
S3_BUCKET="protonlabs-test-frontend-2026"
S3_WEBSITE_ENDPOINT="${S3_BUCKET}.s3-website.ap-south-1.amazonaws.com"
COMMENT="ProtonLabs Test Environment"

echo "🌐 Setting up CloudFront + SSL for $DOMAIN"
echo ""

# Step 1: Request ACM Certificate
echo "📜 Step 1: Requesting SSL certificate from ACM..."
CERT_ARN=$(aws acm request-certificate \
  --domain-name "$DOMAIN" \
  --validation-method DNS \
  --region us-east-1 \
  --output text \
  --query 'CertificateArn')

echo "✅ Certificate requested: $CERT_ARN"
echo ""

# Step 2: Get DNS validation record
echo "📋 Step 2: Getting DNS validation records..."
sleep 5  # Wait for AWS to generate validation record

VALIDATION_INFO=$(aws acm describe-certificate \
  --certificate-arn "$CERT_ARN" \
  --region us-east-1 \
  --query 'Certificate.DomainValidationOptions[0].ResourceRecord' \
  --output json)

VALIDATION_NAME=$(echo $VALIDATION_INFO | jq -r '.Name')
VALIDATION_VALUE=$(echo $VALIDATION_INFO | jq -r '.Value')

echo "⚠️  ADD THIS DNS RECORD IN GODADDY:"
echo ""
echo "Type:  CNAME"
echo "Name:  ${VALIDATION_NAME%.protonlabz.com.}"
echo "Value: $VALIDATION_VALUE"
echo "TTL:   600"
echo ""
echo "Press Enter after adding the DNS record..."
read

# Step 3: Wait for certificate validation
echo "⏳ Step 3: Waiting for certificate validation (this may take 5-10 minutes)..."
aws acm wait certificate-validated \
  --certificate-arn "$CERT_ARN" \
  --region us-east-1

echo "✅ Certificate validated!"
echo ""

# Step 4: Create CloudFront distribution
echo "🚀 Step 4: Creating CloudFront distribution..."

DISTRIBUTION_CONFIG=$(cat <<EOF
{
  "CallerReference": "test-protonlabz-$(date +%s)",
  "Comment": "$COMMENT",
  "Enabled": true,
  "Origins": {
    "Quantity": 1,
    "Items": [{
      "Id": "S3-protonlabs-test",
      "DomainName": "$S3_WEBSITE_ENDPOINT",
      "CustomOriginConfig": {
        "HTTPPort": 80,
        "HTTPSPort": 443,
        "OriginProtocolPolicy": "http-only",
        "OriginSslProtocols": {
          "Quantity": 1,
          "Items": ["TLSv1.2"]
        }
      }
    }]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-protonlabs-test",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["GET", "HEAD"],
      "CachedMethods": {
        "Quantity": 2,
        "Items": ["GET", "HEAD"]
      }
    },
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {"Forward": "none"}
    },
    "MinTTL": 0,
    "DefaultTTL": 86400,
    "MaxTTL": 31536000,
    "Compress": true,
    "TrustedSigners": {
      "Enabled": false,
      "Quantity": 0
    }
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
    "Items": ["$DOMAIN"]
  },
  "ViewerCertificate": {
    "ACMCertificateArn": "$CERT_ARN",
    "SSLSupportMethod": "sni-only",
    "MinimumProtocolVersion": "TLSv1.2_2021"
  },
  "PriceClass": "PriceClass_All",
  "HttpVersion": "http2"
}
EOF
)

DISTRIBUTION_INFO=$(aws cloudfront create-distribution \
  --distribution-config "$DISTRIBUTION_CONFIG" \
  --region us-east-1 \
  --output json)

DISTRIBUTION_ID=$(echo $DISTRIBUTION_INFO | jq -r '.Distribution.Id')
CLOUDFRONT_DOMAIN=$(echo $DISTRIBUTION_INFO | jq -r '.Distribution.DomainName')

echo "✅ CloudFront distribution created!"
echo "   Distribution ID: $DISTRIBUTION_ID"
echo "   CloudFront Domain: $CLOUDFRONT_DOMAIN"
echo ""

# Step 5: Save configuration
cat > cloudfront-config.txt <<EOF
# CloudFront Configuration
Certificate ARN: $CERT_ARN
Distribution ID: $DISTRIBUTION_ID
CloudFront Domain: $CLOUDFRONT_DOMAIN
Custom Domain: $DOMAIN

# Next Steps:
1. Add CNAME record in GoDaddy:
   Type:  CNAME
   Name:  test
   Value: $CLOUDFRONT_DOMAIN
   TTL:   600

2. Wait for CloudFront deployment (15-20 minutes)
   Check status: aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.Status'

3. Update frontend/.env.production:
   VITE_API_URL=https://api-test.protonlabz.com/api

4. Rebuild and deploy frontend:
   cd frontend
   npm run build
   aws s3 sync dist/ s3://$S3_BUCKET --delete

5. Test the site:
   https://$DOMAIN
EOF

cat cloudfront-config.txt
echo ""
echo "✅ Configuration saved to cloudfront-config.txt"
echo ""
echo "⏳ CloudFront is deploying... (this takes 15-20 minutes)"
echo "   Check status: aws cloudfront get-distribution --id $DISTRIBUTION_ID --query 'Distribution.Status'"
