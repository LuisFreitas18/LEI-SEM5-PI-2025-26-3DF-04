#!/bin/bash

################################################################################
# Port Management System - Reload Allowed Networks Configuration
# US3: Dynamic IP Whitelist Configuration Without Restart
################################################################################

set -e

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration paths
CONFIG_FILE="/etc/portmanagement/allowed-networks.conf"
NGINX_TEMPLATE="/etc/portmanagement/nginx-portmanagement.template"
NGINX_CONFIG="/etc/nginx/sites-available/portmanagement"
LOG_FILE="/var/log/network-config-changes.log"
BACKUP_DIR="/etc/portmanagement/backups"

# Functions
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

log_message() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    print_error "Please run as root (use sudo)"
    exit 1
fi

echo "=============================================="
echo "Reloading Allowed Networks Configuration"
echo "US3: Dynamic IP Whitelist Management"
echo "=============================================="
echo ""

# Create necessary directories
mkdir -p /etc/portmanagement
mkdir -p "$BACKUP_DIR"

# Normalize line endings (Windows CRLF -> Unix LF)
# This ensures the file works correctly even if edited on Windows
if [ -f "$CONFIG_FILE" ]; then
    dos2unix "$CONFIG_FILE" 2>/dev/null || sed -i 's/\r$//' "$CONFIG_FILE"
fi

################################################################################
# Step 1: Validate Configuration File
################################################################################
print_info "Step 1: Validating configuration file..."

if [ ! -f "$CONFIG_FILE" ]; then
    print_error "Configuration file not found: $CONFIG_FILE"
    log_message "ERROR: Configuration file not found"
    exit 1
fi

# Parse and validate IP ranges
VALID_NETWORKS=()
INVALID_LINES=()
LINE_NUMBER=0

while IFS= read -r line || [ -n "$line" ]; do
    LINE_NUMBER=$((LINE_NUMBER + 1))
    
    # Trim whitespace first
    line=$(echo "$line" | xargs)
    
    # Skip empty lines and full-line comments
    if [[ -z "$line" || "$line" =~ ^# ]]; then
        continue
    fi
    
    # Remove inline comments (everything after #)
    line=$(echo "$line" | cut -d'#' -f1 | xargs)
    
    # Skip if line became empty after removing comment
    if [[ -z "$line" ]]; then
        continue
    fi
    
    # Validate IPv4 address or CIDR
    if [[ "$line" =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(/[0-9]{1,2})?$ ]]; then
        VALID_NETWORKS+=("$line")
    # Validate IPv6 address or CIDR (more permissive regex)
    elif [[ "$line" =~ ^[0-9a-fA-F:]+(/[0-9]{1,3})?$ ]]; then
        VALID_NETWORKS+=("$line")
    else
        # Only report non-empty invalid lines
        if [[ -n "$line" ]]; then
            INVALID_LINES+=("Line $LINE_NUMBER: '$line'")
            print_warning "Invalid network format: $line (line $LINE_NUMBER)"
        fi
    fi
done < "$CONFIG_FILE"

# Check if any valid networks found
if [ ${#VALID_NETWORKS[@]} -eq 0 ]; then
    print_error "No valid IP ranges found in configuration!"
    log_message "ERROR: No valid IP ranges found"
    exit 1
fi

# Report validation results
print_success "Found ${#VALID_NETWORKS[@]} valid network(s)"

if [ ${#INVALID_LINES[@]} -gt 0 ]; then
    print_warning "Found ${#INVALID_LINES[@]} invalid line(s):"
    for invalid in "${INVALID_LINES[@]}"; do
        echo "  - $invalid"
        log_message "WARNING: Invalid configuration - $invalid"
    done
    echo ""
    read -p "Continue with valid networks only? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Aborted by user"
        exit 0
    fi
fi

################################################################################
# Step 2: Generate Nginx Configuration
################################################################################
print_info "Step 2: Generating Nginx configuration..."

# Create backup of current config
if [ -f "$NGINX_CONFIG" ]; then
    BACKUP_FILE="$BACKUP_DIR/portmanagement.$(date +%Y%m%d_%H%M%S).conf"
    cp "$NGINX_CONFIG" "$BACKUP_FILE"
    print_success "Backed up current config to: $BACKUP_FILE"
fi

# Generate geo block for Nginx
GEO_BLOCK="# Geo-based IP whitelisting (auto-generated from allowed-networks.conf)
# Last updated: $(date '+%Y-%m-%d %H:%M:%S')
geo \$allowed_network {
    default 0;
    
"

# Add each valid network to geo block
for network in "${VALID_NETWORKS[@]}"; do
    # Add comment for better readability
    if [[ "$network" == "127.0.0.1" ]] || [[ "$network" == "::1" ]]; then
        GEO_BLOCK+="    # Localhost
    $network 1;
    
"
    else
        GEO_BLOCK+="    $network 1;
"
    fi
done

GEO_BLOCK+="}"

# Read the template or existing config
if [ -f "$NGINX_TEMPLATE" ]; then
    NGINX_CONTENT=$(<"$NGINX_TEMPLATE")
else
    # Use existing config as template
    NGINX_CONTENT=$(<"$NGINX_CONFIG")
fi

# Replace the geo block in the configuration
# This uses sed to replace everything between "geo $allowed_network {" and the matching "}"
TMP_FILE=$(mktemp)

# Write everything up to geo block
awk '/geo \$allowed_network \{/{exit} {print}' "$NGINX_CONFIG" > "$TMP_FILE"

# Write new geo block
echo "$GEO_BLOCK" >> "$TMP_FILE"

# Write everything after geo block
awk '/geo \$allowed_network \{/,/^}$/{next} flag{print} /^}$/{flag=1}' "$NGINX_CONFIG" >> "$TMP_FILE"

# If the above didn't work (no existing geo block), create a new config
if ! grep -q "geo \$allowed_network" "$TMP_FILE"; then
    print_info "Creating new Nginx configuration from template..."
    
    # Read base template (this should exist in deployment folder)
    if [ -f "/home/deploy/nginx-portmanagement.conf" ]; then
        BASE_TEMPLATE="/home/deploy/nginx-portmanagement.conf"
    elif [ -f "$NGINX_CONFIG" ]; then
        BASE_TEMPLATE="$NGINX_CONFIG"
    else
        print_error "No base template found!"
        rm "$TMP_FILE"
        exit 1
    fi
    
    # Replace geo block in template
    awk -v geo="$GEO_BLOCK" '
        /geo \$allowed_network \{/ { 
            print geo
            in_geo=1
            next
        }
        in_geo && /^}/ {
            in_geo=0
            next
        }
        !in_geo { print }
    ' "$BASE_TEMPLATE" > "$TMP_FILE"
fi

# Move new config to active location
mv "$TMP_FILE" "$NGINX_CONFIG"
print_success "Generated new Nginx configuration"

################################################################################
# Step 3: Validate Nginx Configuration
################################################################################
print_info "Step 3: Testing Nginx configuration..."

if nginx -t 2>&1 | tee /tmp/nginx-test.log; then
    print_success "Nginx configuration is valid"
else
    print_error "Nginx configuration test failed!"
    cat /tmp/nginx-test.log
    
    # Restore backup
    if [ -f "$BACKUP_FILE" ]; then
        print_info "Restoring previous configuration..."
        cp "$BACKUP_FILE" "$NGINX_CONFIG"
        print_warning "Reverted to previous configuration"
    fi
    
    log_message "ERROR: Nginx configuration validation failed"
    exit 1
fi

################################################################################
# Step 4: Reload Nginx (no restart!)
################################################################################
print_info "Step 4: Reloading Nginx (no downtime)..."

if systemctl reload nginx; then
    print_success "Nginx reloaded successfully!"
    log_message "SUCCESS: Reloaded Nginx with ${#VALID_NETWORKS[@]} allowed networks"
else
    print_error "Failed to reload Nginx!"
    log_message "ERROR: Failed to reload Nginx"
    exit 1
fi

################################################################################
# Step 5: Update timestamp in config file
################################################################################
TIMESTAMP="# Last Modified: $(date '+%Y-%m-%d %H:%M:%S')"
if grep -q "# Last Modified:" "$CONFIG_FILE"; then
    sed -i "s/# Last Modified:.*/$TIMESTAMP/" "$CONFIG_FILE"
else
    echo "" >> "$CONFIG_FILE"
    echo "$TIMESTAMP" >> "$CONFIG_FILE"
fi

################################################################################
# Summary
################################################################################
echo ""
echo "=============================================="
echo "✅ Configuration Reloaded Successfully!"
echo "=============================================="
echo ""
echo "📊 Summary:"
echo "  - Valid networks: ${#VALID_NETWORKS[@]}"
echo "  - Invalid lines: ${#INVALID_LINES[@]}"
echo "  - Nginx status: Running (reloaded, no restart)"
echo "  - Backup saved: $BACKUP_FILE"
echo ""
echo "📋 Active Networks:"
for network in "${VALID_NETWORKS[@]}"; do
    echo "  ✓ $network"
done
echo ""
echo "🔍 View logs: tail -f $LOG_FILE"
echo "📖 View active config: cat $NGINX_CONFIG | grep -A 20 'geo'"
echo ""

log_message "Configuration reloaded successfully - ${#VALID_NETWORKS[@]} networks active"
