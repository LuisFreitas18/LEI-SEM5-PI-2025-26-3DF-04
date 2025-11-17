#!/bin/bash

##############################################################################
# Port Management System - VM Setup Script
# This script prepares a Debian VM for automated deployment
##############################################################################

set -e  # Exit on error

echo "=========================================="
echo "Port Management VM Setup Script"
echo "=========================================="
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DEPLOY_PATH="/var/www/portmanagement"
SERVICE_NAME="portmanagement"
DOTNET_VERSION="8.0"

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ️  $1${NC}"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    print_error "Please run as root (use sudo)"
    exit 1
fi

# Check if deploy user exists
if ! id -u deploy >/dev/null 2>&1; then
    print_info "Creating deploy user..."
    useradd -m -s /bin/bash deploy
    print_success "User 'deploy' created"
fi

print_info "Starting VM setup process..."
echo ""

##############################################################################
# 1. Update system packages
##############################################################################
print_info "Step 1: Updating system packages..."
apt-get update
apt-get upgrade -y
print_success "System packages updated"
echo ""

##############################################################################
# 2. Install .NET 8 Runtime
##############################################################################
print_info "Step 2: Installing .NET 8 Runtime..."

# Add Microsoft package repository
if [ ! -f /etc/apt/sources.list.d/microsoft-prod.list ]; then
    wget https://packages.microsoft.com/config/debian/11/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
    dpkg -i packages-microsoft-prod.deb
    rm packages-microsoft-prod.deb
    apt-get update
fi

# Install .NET Runtime
apt-get install -y aspnetcore-runtime-${DOTNET_VERSION}

# Verify installation
if command -v dotnet &> /dev/null; then
    print_success ".NET Runtime installed successfully"
    dotnet --version
else
    print_error ".NET Runtime installation failed"
    exit 1
fi
echo ""

##############################################################################
# 3. Install additional dependencies
##############################################################################
print_info "Step 3: Installing additional dependencies..."
apt-get install -y \
    curl \
    wget \
    git \
    unzip \
    tar \
    systemd

print_success "Dependencies installed"
echo ""

##############################################################################
# 4. Create deployment directory structure
##############################################################################
print_info "Step 4: Creating deployment directory structure..."

# Create main deployment directory
mkdir -p ${DEPLOY_PATH}
mkdir -p ${DEPLOY_PATH}/logs
mkdir -p ${DEPLOY_PATH}/backups

# Set ownership to deploy user
chown -R deploy:deploy ${DEPLOY_PATH}

# Set permissions
chmod -R 755 ${DEPLOY_PATH}

print_success "Directory structure created at ${DEPLOY_PATH}"
echo ""

##############################################################################
# 5. Setup systemd service
##############################################################################
print_info "Step 5: Setting up systemd service..."

# Check if service file exists in current directory
if [ -f "./portmanagement.service" ]; then
    cp ./portmanagement.service /etc/systemd/system/${SERVICE_NAME}.service
    print_success "Service file copied from current directory"
else
    print_info "Service file not found in current directory. You'll need to copy it manually."
    print_info "Copy deployment/portmanagement.service to /etc/systemd/system/${SERVICE_NAME}.service"
fi

# Reload systemd daemon
systemctl daemon-reload

# Enable service (but don't start yet - no application deployed)
systemctl enable ${SERVICE_NAME}.service

print_success "Systemd service configured and enabled"
echo ""

##############################################################################
# 6. Setup SSH for GitHub Actions
##############################################################################
print_info "Step 6: Setting up SSH for GitHub Actions..."

# Ensure .ssh directory exists for deploy user
mkdir -p /home/deploy/.ssh
chown deploy:deploy /home/deploy/.ssh
chmod 700 /home/deploy/.ssh

# Check if authorized_keys exists
if [ ! -f /home/deploy/.ssh/authorized_keys ]; then
    touch /home/deploy/.ssh/authorized_keys
    chown deploy:deploy /home/deploy/.ssh/authorized_keys
    chmod 600 /home/deploy/.ssh/authorized_keys
fi

print_success "SSH directory configured for deploy user"
print_info "Now you need to (as deploy user):"
print_info "  1. Switch to deploy user: su - deploy"
print_info "  2. Generate SSH key: ssh-keygen -t ed25519 -f ~/.ssh/github_key -N ''"
print_info "  3. Add public key: cat ~/.ssh/github_key.pub >> ~/.ssh/authorized_keys"
print_info "  4. Copy private key: cat ~/.ssh/github_key (add to GitHub Secrets as VM_KEY)"
echo ""

##############################################################################
# 7. Configure firewall (optional)
##############################################################################
print_info "Step 7: Firewall configuration..."

if command -v ufw &> /dev/null; then
    print_info "UFW detected. Opening ports..."
    ufw allow 22/tcp    # SSH
    ufw allow 5000/tcp  # API
    ufw allow 5001/tcp  # API HTTPS
    print_success "Firewall rules added"
else
    print_info "UFW not installed. Skipping firewall configuration."
fi
echo ""

##############################################################################
# 8. Create deployment info file
##############################################################################
print_info "Step 8: Creating deployment info file..."

cat > ${DEPLOY_PATH}/deployment-info.txt << EOF
Port Management System - Deployment Information
================================================

Deployed to: $(hostname)
Setup date: $(date)
.NET Version: $(dotnet --version 2>/dev/null || echo "Not available")
Deploy path: ${DEPLOY_PATH}
Service name: ${SERVICE_NAME}
Deploy user: deploy

GitHub Repository:
https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04

Useful commands:
- Check service status: systemctl status ${SERVICE_NAME}
- View logs: journalctl -u ${SERVICE_NAME} -f
- Restart service: systemctl restart ${SERVICE_NAME}
- Stop service: systemctl stop ${SERVICE_NAME}
- Start service: systemctl start ${SERVICE_NAME}
EOF

print_success "Deployment info file created"
echo ""

##############################################################################
# Summary
##############################################################################
echo "=========================================="
echo "✅ VM Setup Completed Successfully!"
echo "=========================================="
echo ""
echo "📋 Summary:"
echo "  - .NET ${DOTNET_VERSION} Runtime installed"
echo "  - Deployment directory: ${DEPLOY_PATH}"
echo "  - Service name: ${SERVICE_NAME}"
echo "  - Service status: $(systemctl is-enabled ${SERVICE_NAME} 2>/dev/null || echo 'Not configured')"
echo ""
echo "🔑 Next Steps:"
echo "  1. Switch to deploy user:"
echo "     su - deploy"
echo ""
echo "  2. Generate GitHub SSH key (as deploy user):"
echo "     ssh-keygen -t ed25519 -f ~/.ssh/github_key -N ''"
echo ""
echo "  3. Add public key to authorized_keys:"
echo "     cat ~/.ssh/github_key.pub >> ~/.ssh/authorized_keys"
echo ""
echo "  4. Copy private key to GitHub Secrets:"
echo "     cat ~/.ssh/github_key"
echo "     (Add as VM_KEY in GitHub)"
echo ""
echo "  5. Add other GitHub Secrets:"
echo "     - VM_HOST: $(hostname -I | awk '{print $1}')"
echo "     - VM_USER: deploy"
echo ""
echo "  5. Test the deployment pipeline!"
echo ""
echo "📖 For more information, see: Docs/DEPLOYMENT_GUIDE.md"
echo ""
