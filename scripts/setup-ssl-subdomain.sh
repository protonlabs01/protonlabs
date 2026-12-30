#!/bin/bash
set -e

DOMAIN="api-test.protonlabz.com"
EMAIL="protonlabs01@gmail.com"

echo "🔐 Setting up SSL for $DOMAIN"

# Install Certbot
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d $DOMAIN --non-interactive --agree-tos --email $EMAIL --redirect

# Configure Nginx for backend API
sudo tee /etc/nginx/sites-available/protonlabs > /dev/null <<'EOF'
server {
    listen 80;
    server_name api-test.protonlabz.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api-test.protonlabz.com;

    ssl_certificate /etc/letsencrypt/live/api-test.protonlabz.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api-test.protonlabz.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Backend API
    location /api {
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

    # Health check
    location /health {
        proxy_pass http://localhost:3000/health;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
EOF

# Enable site and restart Nginx
sudo ln -sf /etc/nginx/sites-available/protonlabs /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

echo "✅ SSL configured for $DOMAIN"
echo "📝 Certificate auto-renewal enabled"
echo ""
echo "Next steps:"
echo "1. Add DNS record in GoDaddy: A record 'api-test' → 13.203.202.132"
echo "2. Wait 5-10 minutes for DNS propagation"
echo "3. Update frontend .env.production: VITE_API_URL=https://api-test.protonlabz.com/api"
