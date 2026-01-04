#!/bin/bash
# ============================================================================
# Setup Script for VM vs922.dei.isep.ipp.pt
# ============================================================================
# This script installs and configures:
# - SWI-Prolog Server (Port 8080)
# - Node.js OEM Backend (Port 5100)
# ============================================================================

set -e  # Exit on error

echo "============================================"
echo "VM vs922 Setup Script"
echo "============================================"
echo ""

# ============================================================================
# 1. System Update
# ============================================================================
echo "[1/7] Updating system packages..."
sudo apt-get update
sudo apt-get upgrade -y

# ============================================================================
# 2. Install SWI-Prolog
# ============================================================================
echo "[2/7] Installing SWI-Prolog..."
sudo apt-get install -y software-properties-common
sudo apt-add-repository -y ppa:swi-prolog/stable
sudo apt-get update
sudo apt-get install -y swi-prolog

# Verify installation
swipl --version

# ============================================================================
# 3. Install Node.js 20.x
# ============================================================================
echo "[3/7] Installing Node.js 20.x..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version

# Install global dependencies
sudo npm install -g tsx

# ============================================================================
# 4. Install MongoDB (if not already installed)
# ============================================================================
echo "[4/7] Checking MongoDB installation..."
if ! command -v mongod &> /dev/null; then
    echo "Installing MongoDB..."
    sudo apt-get install -y mongodb
    sudo systemctl start mongod
    sudo systemctl enable mongod
else
    echo "MongoDB already installed"
fi

# ============================================================================
# 5. Create Application Directories
# ============================================================================
echo "[5/7] Creating application directories..."
sudo mkdir -p /opt/prolog-server
sudo mkdir -p /opt/oem-backend

# ============================================================================
# 6. Configure Firewall
# ============================================================================
echo "[6/7] Configuring firewall..."
sudo ufw allow 8080/tcp comment 'Prolog Server'
sudo ufw allow 5100/tcp comment 'OEM Backend'
sudo ufw reload

# ============================================================================
# 7. Install Nginx (if not already installed)
# ============================================================================
echo "[7/7] Checking Nginx installation..."
if ! command -v nginx &> /dev/null; then
    echo "Installing Nginx..."
    sudo apt-get install -y nginx
    sudo systemctl start nginx
    sudo systemctl enable nginx
else
    echo "Nginx already installed"
fi

echo ""
echo "============================================"
echo "Setup Complete!"
echo "============================================"
echo ""
echo "Next steps:"
echo "1. Transfer Prolog files to /opt/prolog-server/"
echo "2. Transfer OEM Backend files to /opt/oem-backend/"
echo "3. Run ./setup-prolog-service.sh"
echo "4. Run ./setup-oem-service.sh"
echo "5. Run ./setup-nginx-proxies.sh"
echo ""
