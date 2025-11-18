#!/bin/bash

################################################################################
# Port Management System - Setup Dynamic Network Configuration
# US3: Initial Setup for Configurable IP Whitelist
################################################################################

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    print_error "Please run as root (use sudo)"
    exit 1
fi

echo "=============================================="
echo "Setting Up Dynamic Network Configuration"
echo "US3: Configurable IP Whitelist"
echo "=============================================="
echo ""

################################################################################
# Step 1: Create directory structure
################################################################################
print_info "Step 1: Creating directory structure..."

mkdir -p /etc/portmanagement
mkdir -p /etc/portmanagement/backups
mkdir -p /var/log

print_success "Directories created"

################################################################################
# Step 2: Copy configuration file
################################################################################
print_info "Step 2: Installing configuration file..."

if [ -f "/home/deploy/allowed-networks.conf" ]; then
    # Convert Windows line endings to Unix (CRLF -> LF)
    dos2unix /home/deploy/allowed-networks.conf 2>/dev/null || sed -i 's/\r$//' /home/deploy/allowed-networks.conf
    cp /home/deploy/allowed-networks.conf /etc/portmanagement/
    chmod 644 /etc/portmanagement/allowed-networks.conf
    print_success "Configuration file installed (line endings normalized)"
else
    print_error "Source file not found: /home/deploy/allowed-networks.conf"
    exit 1
fi

################################################################################
# Step 3: Install scripts
################################################################################
print_info "Step 3: Installing management scripts..."

# Reload script
if [ -f "/home/deploy/reload-allowed-networks.sh" ]; then
    cp /home/deploy/reload-allowed-networks.sh /usr/local/bin/
    chmod +x /usr/local/bin/reload-allowed-networks.sh
    print_success "Reload script installed"
else
    print_error "Reload script not found"
    exit 1
fi

# Show script
if [ -f "/home/deploy/show-allowed-networks.sh" ]; then
    cp /home/deploy/show-allowed-networks.sh /usr/local/bin/
    chmod +x /usr/local/bin/show-allowed-networks.sh
    print_success "Show script installed"
else
    print_error "Show script not found"
    exit 1
fi

################################################################################
# Step 4: Create log file
################################################################################
print_info "Step 4: Creating log file..."

touch /var/log/network-config-changes.log
chmod 644 /var/log/network-config-changes.log

print_success "Log file created"

################################################################################
# Step 5: Create Nginx template backup
################################################################################
print_info "Step 5: Backing up Nginx configuration as template..."

if [ -f "/etc/nginx/sites-available/portmanagement" ]; then
    cp /etc/nginx/sites-available/portmanagement /etc/portmanagement/nginx-portmanagement.template
    print_success "Template created"
else
    print_warning "Nginx config not found - will be created on first reload"
fi

################################################################################
# Step 6: Initial configuration load
################################################################################
print_info "Step 6: Loading initial configuration..."

if /usr/local/bin/reload-allowed-networks.sh; then
    print_success "Initial configuration loaded"
else
    print_error "Failed to load initial configuration"
    exit 1
fi

################################################################################
# Step 7: Setup log rotation
################################################################################
print_info "Step 7: Setting up log rotation..."

cat > /etc/logrotate.d/portmanagement-network << 'EOF'
/var/log/network-config-changes.log {
    weekly
    rotate 12
    compress
    delaycompress
    missingok
    notifempty
    create 0644 root root
}
EOF

print_success "Log rotation configured"

################################################################################
# Step 8: Create cron job for automatic validation (optional)
################################################################################
print_info "Step 8: Setting up periodic validation..."

# Create a script that validates config every hour
cat > /etc/cron.hourly/validate-network-config << 'EOF'
#!/bin/bash
# Validate network configuration and alert if invalid

CONFIG_FILE="/etc/portmanagement/allowed-networks.conf"
LOG_FILE="/var/log/network-config-changes.log"

if [ ! -f "$CONFIG_FILE" ]; then
    echo "[$(date)] ERROR: Configuration file missing!" >> "$LOG_FILE"
    exit 1
fi

# Simple validation
VALID_COUNT=$(grep -v '^#' "$CONFIG_FILE" | grep -v '^[[:space:]]*$' | wc -l)

if [ "$VALID_COUNT" -eq 0 ]; then
    echo "[$(date)] WARNING: No valid networks in configuration!" >> "$LOG_FILE"
fi
EOF

chmod +x /etc/cron.hourly/validate-network-config

print_success "Periodic validation configured"

################################################################################
# Summary
################################################################################
echo ""
echo "=============================================="
echo "✅ Setup Complete!"
echo "=============================================="
echo ""
echo "📁 Files Installed:"
echo "  - Configuration: /etc/portmanagement/allowed-networks.conf"
echo "  - Reload script: /usr/local/bin/reload-allowed-networks.sh"
echo "  - Show script:   /usr/local/bin/show-allowed-networks.sh"
echo "  - Log file:      /var/log/network-config-changes.log"
echo ""
echo "📋 Usage:"
echo "  1. Edit allowed networks:"
echo "     sudo nano /etc/portmanagement/allowed-networks.conf"
echo ""
echo "  2. Reload configuration (no restart!):"
echo "     sudo reload-allowed-networks.sh"
echo ""
echo "  3. View active networks:"
echo "     sudo show-allowed-networks.sh"
echo ""
echo "🔍 Features:"
echo "  ✓ Simple text file format"
echo "  ✓ No system restart required"
echo "  ✓ Automatic validation"
echo "  ✓ Invalid configs detected and logged"
echo "  ✓ Automatic backups"
echo "  ✓ Periodic health checks"
echo ""
echo "📖 Documentation: See Docs/DYNAMIC_NETWORK_CONFIG_GUIDE.md"
echo ""
