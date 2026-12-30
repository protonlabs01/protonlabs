#!/bin/bash
# ProtonLabs Frontend Deployment Script
# Run this on your LOCAL machine

set -e

echo "🎨 ProtonLabs Frontend Deployment"
echo "=================================="
echo ""

cd "$(dirname "$0")/frontend"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build frontend
echo "🔨 Building frontend..."
npm run build

echo "✅ Frontend built successfully"
echo ""

# Deploy to S3
echo "☁️  Deploying to S3..."
aws s3 sync dist/ s3://protonlabs-test-frontend-2026 --delete --region ap-south-1

echo ""
echo "=================================="
echo "✅ Frontend Deployed!"
echo "=================================="
echo ""
echo "🌐 Your frontend is now live at:"
echo "   http://protonlabs-test-frontend-2026.s3-website.ap-south-1.amazonaws.com"
echo ""
echo "🧪 Test it:"
echo "   open http://protonlabs-test-frontend-2026.s3-website.ap-south-1.amazonaws.com"
echo ""
