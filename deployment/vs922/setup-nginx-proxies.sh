#!/bin/bash
# ============================================================================
# Setup Nginx Proxy for Services on VM vs922
# ============================================================================

set -e

echo "============================================"
echo "Configuring Nginx Proxies"
echo "============================================"
echo ""

# ============================================================================
# 1. Create Prolog Server Proxy Configuration
# ============================================================================
echo "[1/3] Creating Prolog Server proxy configuration..."
sudo tee /etc/nginx/sites-available/prolog-planning > /dev/null <<'EOF'
server {
    listen 8080;
    server_name vs922.dei.isep.ipp.pt _;

    location / {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers
        add_header 'Access-Control-Allow-Origin' '*' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;
        
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }
}
EOF

# ============================================================================
# 2. Create OEM Backend Proxy Configuration
# ============================================================================
echo "[2/3] Creating OEM Backend proxy configuration..."
sudo tee /etc/nginx/sites-available/oem-backend > /dev/null <<'EOF'
server {
    listen 5100;
    server_name vs922.dei.isep.ipp.pt _;

    location / {
        proxy_pass http://localhost:5100;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers
        add_header 'Access-Control-Allow-Origin' '*' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization, X-Internal-API-Key' always;
        
        if ($request_method = 'OPTIONS') {
            return 204;
        }
    }
}
EOF

# ============================================================================
# 3. Enable Sites and Restart Nginx
# ============================================================================
echo "[3/3] Enabling sites and restarting nginx..."

# Create symbolic links if they don't exist
if [ ! -L /etc/nginx/sites-enabled/prolog-planning ]; then
    sudo ln -s /etc/nginx/sites-available/prolog-planning /etc/nginx/sites-enabled/
fi

if [ ! -L /etc/nginx/sites-enabled/oem-backend ]; then
    sudo ln -s /etc/nginx/sites-available/oem-backend /etc/nginx/sites-enabled/
fi

# Test nginx configuration
echo "Testing nginx configuration..."
sudo nginx -t

# Restart nginx
echo "Restarting nginx..."
sudo systemctl restart nginx

echo ""
echo "============================================"
echo "Nginx Configuration Complete!"
echo "============================================"
echo ""
echo "Proxies configured:"
echo "  http://vs922.dei.isep.ipp.pt:8080 -> Prolog Server"
echo "  http://vs922.dei.isep.ipp.pt:5100 -> OEM Backend"
echo ""
echo "Test the proxies:"
echo "  curl http://localhost:8080/health"
echo "  curl http://localhost:5100/"
echo ""
