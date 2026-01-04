#!/bin/bash
# ============================================================================
# Setup OEM Backend Service on VM vs922
# ============================================================================

set -e

echo "============================================"
echo "Setting up OEM Backend Service"
echo "============================================"
echo ""

# Check if files exist
if [ ! -d "/opt/oem-backend/src" ]; then
    echo "ERROR: OEM Backend files not found in /opt/oem-backend/"
    echo "Please transfer files first using:"
    echo "  scp -r OEM_module_backend/* root@vs922.dei.isep.ipp.pt:/opt/oem-backend/"
    exit 1
fi

# Navigate to directory
cd /opt/oem-backend

# Create .env if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cat > .env <<EOF
# OEM API Configuration
PORT=5100

# External APIs (ATUALIZAR CONFORME NECESSÁRIO)
MDR_API_BASE_URL=http://10.9.51.206:5000
PLANNING_API_BASE_URL=http://localhost:8080

# Internal API Key (SINCRONIZAR COM appsettings.json)
INTERNAL_API_KEY=PMGMT-INT-2025-7f8a9b2c4d6e1a3f5b9c8d7e6a4b2c1d

# Set to true to disable authentication (for development purposes only)
DISABLE_AUTH=false
EOF
    echo ".env created - PLEASE REVIEW AND UPDATE URLs!"
fi

# Install dependencies
echo "Installing Node.js dependencies..."
npm install --production

# Create systemd service
echo "Creating systemd service..."
sudo tee /etc/systemd/system/oem-backend.service > /dev/null <<EOF
[Unit]
Description=OEM Backend (Node.js)
After=network.target mongod.service

[Service]
Type=simple
User=root
WorkingDirectory=/opt/oem-backend
Environment=NODE_ENV=production
ExecStart=/usr/bin/npx tsx src/server.ts
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd
echo "Reloading systemd daemon..."
sudo systemctl daemon-reload

# Enable service
echo "Enabling oem-backend service..."
sudo systemctl enable oem-backend

# Start service
echo "Starting oem-backend service..."
sudo systemctl start oem-backend

# Wait a moment
sleep 2

# Check status
echo ""
echo "Service status:"
sudo systemctl status oem-backend --no-pager

echo ""
echo "============================================"
echo "OEM Backend Setup Complete!"
echo "============================================"
echo ""
echo "Useful commands:"
echo "  sudo systemctl status oem-backend"
echo "  sudo systemctl restart oem-backend"
echo "  sudo systemctl stop oem-backend"
echo "  sudo journalctl -u oem-backend -f"
echo ""
echo "Test the server:"
echo "  curl http://localhost:5100/"
echo ""
