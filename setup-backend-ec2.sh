#!/bin/bash
# ProtonLabs Backend Setup Script for EC2
# Run this on the EC2 instance

set -e

echo "🚀 ProtonLabs Backend Setup Starting..."
echo "=========================================="
echo ""

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
echo "📦 Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify Node installation
NODE_VERSION=$(node --version)
NPM_VERSION=$(npm --version)
echo "✅ Node.js ${NODE_VERSION} installed"
echo "✅ npm ${NPM_VERSION} installed"
echo ""

# Install PM2 globally
echo "📦 Installing PM2..."
sudo npm install -g pm2

# Install Nginx
echo "📦 Installing Nginx..."
sudo apt install -y nginx

# Install Git
echo "📦 Installing Git..."
sudo apt install -y git

echo ""
echo "✅ All packages installed successfully!"
echo ""

# Create app directory
echo "📁 Setting up application directory..."
sudo mkdir -p /var/www/protonlabs
sudo chown -R ubuntu:ubuntu /var/www/protonlabs

# Clone repository
echo "📥 Cloning repository..."
cd /var/www/protonlabs
git clone https://github.com/protonlabs01/protonlabs.git .

echo "✅ Repository cloned"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd /var/www/protonlabs/backend
npm install

# Build backend
echo "🔨 Building backend..."
npm run build

echo "✅ Backend built successfully"
echo ""

# Create .env file (needs manual editing for RDS endpoint)
echo "📝 Creating .env file..."
cat > .env << 'EOF'
NODE_ENV=test
PORT=3000

# Database - UPDATE DB_HOST with RDS endpoint!
DB_HOST=YOUR_RDS_ENDPOINT_HERE
DB_PORT=5432
DB_NAME=protonlabs_test
DB_USER=postgres
DB_PASSWORD=ProtonLabsTest2026!
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false

# Razorpay
RAZORPAY_KEY_ID=rzp_test_UC1EToPAk3Pn3I
RAZORPAY_KEY_SECRET=YOUR_RAZORPAY_SECRET
RAZORPAY_TEST_MODE=true

# JWT
JWT_SECRET=test-jwt-secret-protonlabs-2026
JWT_REFRESH_SECRET=test-jwt-refresh-secret-protonlabs-2026

# Session
SESSION_SECRET=test-session-secret-protonlabs-2026

# Frontend URL
FRONTEND_URL=http://protonlabs-test-frontend-2026.s3-website.ap-south-1.amazonaws.com

# Email
EMAIL_FROM=test@protonlabs.com
EMAIL_FROM_NAME=Proton Labs Test
ADMIN_EMAIL=admin@protonlabs.com
EOF

echo "⚠️  IMPORTANT: Edit .env and update DB_HOST with your RDS endpoint!"
echo ""
echo "   nano .env"
echo ""
echo "Press Enter when you've updated DB_HOST..."
read

# Start backend with PM2
echo "🚀 Starting backend with PM2..."
pm2 start dist/index.js --name protonlabs-backend --env test
pm2 save

# Setup PM2 to start on boot
echo "⚙️  Setting up PM2 startup..."
pm2 startup | grep "sudo" | bash || true

echo "✅ Backend started with PM2"
echo ""

# Configure Nginx
echo "⚙️  Configuring Nginx..."
sudo tee /etc/nginx/sites-available/protonlabs > /dev/null << 'NGINX_EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
NGINX_EOF

# Enable site
sudo ln -sf /etc/nginx/sites-available/protonlabs /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test and restart Nginx
echo "🧪 Testing Nginx configuration..."
sudo nginx -t

echo "🔄 Restarting Nginx..."
sudo systemctl restart nginx
sudo systemctl enable nginx

echo "✅ Nginx configured and running"
echo ""

# Test backend
echo "🧪 Testing backend..."
sleep 2
curl http://localhost/api/health || echo "⚠️  Backend not responding yet"

echo ""
echo "=========================================="
echo "✅ Backend Setup Complete!"
echo "=========================================="
echo ""
echo "📋 Next steps:"
echo "   1. Check PM2 status: pm2 status"
echo "   2. View logs: pm2 logs protonlabs-backend"
echo "   3. Test API: curl http://localhost/api/health"
echo ""
echo "🌐 Your backend is now running at:"
echo "   http://13.203.202.132/api"
echo ""
