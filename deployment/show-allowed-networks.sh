#!/bin/bash

################################################################################
# Port Management System - Show Currently Allowed Networks
# US3: View Active IP Whitelist
################################################################################

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

CONFIG_FILE="/etc/portmanagement/allowed-networks.conf"
NGINX_CONFIG="/etc/nginx/sites-available/portmanagement"

echo -e "${BLUE}=============================================="
echo "Currently Allowed Networks"
echo -e "==============================================${NC}"
echo ""

# Show from configuration file
if [ -f "$CONFIG_FILE" ]; then
    echo -e "${CYAN}📄 From Configuration File:${NC}"
    echo -e "${CYAN}   ($CONFIG_FILE)${NC}"
    echo ""
    
    grep -v '^#' "$CONFIG_FILE" | grep -v '^[[:space:]]*$' | while read -r network; do
        echo -e "  ${GREEN}✓${NC} $network"
    done
    echo ""
else
    echo "⚠️  Configuration file not found: $CONFIG_FILE"
    echo ""
fi

# Show from active Nginx config
if [ -f "$NGINX_CONFIG" ]; then
    echo -e "${CYAN}🌐 Active in Nginx:${NC}"
    echo -e "${CYAN}   ($NGINX_CONFIG)${NC}"
    echo ""
    
    # Extract geo block
    awk '/geo \$allowed_network \{/,/^}$/' "$NGINX_CONFIG" | \
        grep -E '^\s+[0-9a-fA-F.:]+' | \
        sed 's/[[:space:]]*//g' | \
        sed 's/1;//g' | \
        while read -r network; do
            echo -e "  ${GREEN}✓${NC} $network"
        done
    echo ""
else
    echo "⚠️  Nginx config not found: $NGINX_CONFIG"
    echo ""
fi

# Show last modification time
if [ -f "$CONFIG_FILE" ]; then
    LAST_MODIFIED=$(grep "# Last Modified:" "$CONFIG_FILE" | cut -d: -f2-)
    if [ -n "$LAST_MODIFIED" ]; then
        echo -e "${CYAN}🕐 Last Updated:${NC}$LAST_MODIFIED"
    fi
    echo ""
fi

# Show Nginx status
echo -e "${CYAN}📊 Nginx Status:${NC}"
if systemctl is-active --quiet nginx; then
    echo -e "  ${GREEN}✓${NC} Running"
else
    echo -e "  ${RED}✗${NC} Not running"
fi
echo ""

# Show recent access attempts
LOG_FILE="/var/log/network-config-changes.log"
if [ -f "$LOG_FILE" ]; then
    echo -e "${CYAN}📝 Recent Configuration Changes:${NC}"
    tail -5 "$LOG_FILE" | while read -r line; do
        echo "  $line"
    done
    echo ""
fi

echo -e "${BLUE}=============================================="
echo "Commands:"
echo -e "==============================================${NC}"
echo "  Edit networks:  sudo nano $CONFIG_FILE"
echo "  Reload config:  sudo /usr/local/bin/reload-allowed-networks.sh"
echo "  View this info: sudo /usr/local/bin/show-allowed-networks.sh"
echo ""
