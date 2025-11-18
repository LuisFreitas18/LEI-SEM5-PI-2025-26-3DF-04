#!/bin/bash

##############################################################################
# Port Management System - Network Security Configuration
# US2: Restrict access to DEI internal network only
##############################################################################

set -e  # Exit on error

echo "=========================================="
echo "Network Security Configuration Script"
echo "US2: DEI Network Access Restriction"
echo "=========================================="
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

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

##############################################################################
# Configuration Variables - ADJUST THESE FOR YOUR NETWORK
##############################################################################

# DEI Network IP ranges (adjust based on your actual DEI network)
DEI_NETWORK_RANGES=(
    "10.8.0.0/16"        # DEI Labs Network (Rede dos Laboratórios)
    "10.4.0.0/16"        # DEI Offices Network (Rede dos Gabinetes)
    "193.136.62.5"       # Labs public IPv4
    "193.136.60.24"      # Offices public IPv4
    "193.136.62.3"       # www.dei.isep.ipp.pt
)

# Services to protect
API_PORT=5000
NGINX_PORT=80
NGINX_HTTPS_PORT=443

# Log file for unauthorized access attempts
UNAUTHORIZED_LOG="/var/log/unauthorized_access.log"

print_info "Starting network security configuration..."
echo ""

##############################################################################
# 1. Install required packages
##############################################################################
print_info "Step 1: Installing required packages..."

apt-get update -qq
apt-get install -y iptables iptables-persistent nginx fail2ban

print_success "Packages installed"
echo ""

##############################################################################
# 2. Configure iptables firewall
##############################################################################
print_info "Step 2: Configuring iptables firewall..."

# Flush existing rules
iptables -F
iptables -X
iptables -t nat -F
iptables -t nat -X
iptables -t mangle -F
iptables -t mangle -X

# Set default policies
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT

# Allow loopback
iptables -A INPUT -i lo -j ACCEPT
iptables -A OUTPUT -o lo -j ACCEPT

# Allow established connections
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT

# Allow SSH (port 22) from anywhere (IMPORTANT - don't lock yourself out!)
iptables -A INPUT -p tcp --dport 22 -j ACCEPT

# Allow API and Nginx only from DEI network ranges
for RANGE in "${DEI_NETWORK_RANGES[@]}"; do
    print_info "Allowing access from: $RANGE"
    iptables -A INPUT -p tcp --dport $API_PORT -s $RANGE -j ACCEPT
    iptables -A INPUT -p tcp --dport $NGINX_PORT -s $RANGE -j ACCEPT
    iptables -A INPUT -p tcp --dport $NGINX_HTTPS_PORT -s $RANGE -j ACCEPT
done

# Log and drop unauthorized access attempts to API/Web ports
iptables -A INPUT -p tcp --dport $API_PORT -j LOG --log-prefix "BLOCKED_API: " --log-level 4
iptables -A INPUT -p tcp --dport $API_PORT -j DROP

iptables -A INPUT -p tcp --dport $NGINX_PORT -j LOG --log-prefix "BLOCKED_WEB: " --log-level 4
iptables -A INPUT -p tcp --dport $NGINX_PORT -j DROP

iptables -A INPUT -p tcp --dport $NGINX_HTTPS_PORT -j LOG --log-prefix "BLOCKED_HTTPS: " --log-level 4
iptables -A INPUT -p tcp --dport $NGINX_HTTPS_PORT -j DROP

# Save iptables rules
iptables-save > /etc/iptables/rules.v4

print_success "Firewall rules configured and saved"
echo ""

##############################################################################
# 3. Configure Nginx as reverse proxy
##############################################################################
print_info "Step 3: Configuring Nginx reverse proxy..."

# Backup existing nginx config if it exists
if [ -f /etc/nginx/sites-available/portmanagement ]; then
    cp /etc/nginx/sites-available/portmanagement /etc/nginx/sites-available/portmanagement.backup.$(date +%Y%m%d_%H%M%S)
fi

# Remove default nginx site
rm -f /etc/nginx/sites-enabled/default

# Enable the portmanagement site (will be created separately)
if [ -f /etc/nginx/sites-available/portmanagement ]; then
    ln -sf /etc/nginx/sites-available/portmanagement /etc/nginx/sites-enabled/
    print_success "Nginx site configuration linked"
else
    print_info "Nginx site config not found. Please copy nginx-portmanagement.conf to /etc/nginx/sites-available/portmanagement"
fi

# Test nginx configuration
if nginx -t 2>/dev/null; then
    systemctl restart nginx
    systemctl enable nginx
    print_success "Nginx configured and restarted"
else
    print_info "Nginx configuration needs to be completed manually"
fi

echo ""

##############################################################################
# 4. Configure fail2ban for additional security
##############################################################################
print_info "Step 4: Configuring fail2ban..."

# Create fail2ban jail for our application
cat > /etc/fail2ban/jail.d/portmanagement.conf << 'EOF'
[portmanagement]
enabled = true
port = 80,443,5000
filter = portmanagement
logpath = /var/log/nginx/access.log
maxretry = 5
bantime = 3600
findtime = 600
EOF

# Create fail2ban filter
cat > /etc/fail2ban/filter.d/portmanagement.conf << 'EOF'
[Definition]
failregex = ^<HOST> .* "(GET|POST|PUT|DELETE) .* HTTP/.*" (403|401) .*$
ignoreregex =
EOF

systemctl restart fail2ban
systemctl enable fail2ban

print_success "Fail2ban configured"
echo ""

##############################################################################
# 5. Setup logging for unauthorized access
##############################################################################
print_info "Step 5: Setting up unauthorized access logging..."

# Create log file if it doesn't exist
touch $UNAUTHORIZED_LOG
chmod 640 $UNAUTHORIZED_LOG

# Configure rsyslog to capture firewall logs
cat > /etc/rsyslog.d/20-portmanagement.conf << EOF
# Log blocked access attempts
:msg,contains,"BLOCKED_API" $UNAUTHORIZED_LOG
:msg,contains,"BLOCKED_WEB" $UNAUTHORIZED_LOG
:msg,contains,"BLOCKED_HTTPS" $UNAUTHORIZED_LOG
& stop
EOF

systemctl restart rsyslog

print_success "Logging configured: $UNAUTHORIZED_LOG"
echo ""

##############################################################################
# 6. Create monitoring script
##############################################################################
print_info "Step 6: Creating monitoring script..."

cat > /usr/local/bin/check-unauthorized-access.sh << 'SCRIPT_EOF'
#!/bin/bash
# Monitor unauthorized access attempts

LOGFILE="/var/log/unauthorized_access.log"
ALERT_COUNT=10

if [ -f "$LOGFILE" ]; then
    COUNT=$(wc -l < "$LOGFILE")
    if [ $COUNT -gt $ALERT_COUNT ]; then
        echo "⚠️  WARNING: $COUNT unauthorized access attempts detected!"
        echo "Last 10 attempts:"
        tail -10 "$LOGFILE"
    else
        echo "✅ Security status: $COUNT unauthorized attempts (threshold: $ALERT_COUNT)"
    fi
else
    echo "✅ No unauthorized access log found"
fi
SCRIPT_EOF

chmod +x /usr/local/bin/check-unauthorized-access.sh

print_success "Monitoring script created: /usr/local/bin/check-unauthorized-access.sh"
echo ""

##############################################################################
# Summary
##############################################################################
echo "=========================================="
echo "✅ Network Security Configuration Complete!"
echo "=========================================="
echo ""
echo "📋 Summary:"
echo "  - Firewall (iptables) configured"
echo "  - Access restricted to DEI network ranges:"
for RANGE in "${DEI_NETWORK_RANGES[@]}"; do
    echo "    • $RANGE"
done
echo "  - Nginx reverse proxy ready (complete configuration separately)"
echo "  - Fail2ban installed and configured"
echo "  - Unauthorized access logging enabled"
echo ""
echo "🔍 Useful Commands:"
echo "  - View firewall rules: iptables -L -v -n"
echo "  - View unauthorized access: tail -f $UNAUTHORIZED_LOG"
echo "  - Check security status: /usr/local/bin/check-unauthorized-access.sh"
echo "  - Fail2ban status: fail2ban-client status portmanagement"
echo ""
echo "⚠️  IMPORTANT:"
echo "  1. Adjust DEI_NETWORK_RANGES in this script if needed"
echo "  2. Copy nginx-portmanagement.conf to /etc/nginx/sites-available/portmanagement"
echo "  3. Test access from inside and outside DEI network"
echo "  4. SSH (port 22) remains open for administration"
echo ""
echo "📖 For more information, see: Docs/NETWORK_SECURITY_GUIDE.md"
echo ""
