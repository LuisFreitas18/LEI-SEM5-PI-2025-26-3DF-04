#!/bin/bash

##############################################################################
# SPA Deployment Verification Script
# Verifies that the VM is properly configured for frontend deployment
##############################################################################

set -e

echo "=========================================="
echo "SPA Deployment Configuration Check"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Check Nginx installation
echo "Checking Nginx installation..."
if command -v nginx &> /dev/null; then
    print_success "Nginx is installed"
    nginx -v
else
    print_error "Nginx is NOT installed"
    echo "Install with: sudo apt-get install nginx"
    exit 1
fi
echo ""

# Check Nginx status
echo "Checking Nginx status..."
if sudo systemctl is-active --quiet nginx; then
    print_success "Nginx is running"
else
    print_warning "Nginx is not running"
    echo "Start with: sudo systemctl start nginx"
fi
echo ""

# Check SPA directory
echo "Checking SPA deployment directory..."
SPA_PATH="/var/www/portmanagement-spa"

if [ -d "$SPA_PATH" ]; then
    print_success "SPA directory exists: $SPA_PATH"
    
    if [ -f "$SPA_PATH/index.html" ]; then
        print_success "index.html found"
    else
        print_warning "index.html NOT found (SPA not deployed yet)"
    fi
    
    echo "Directory contents:"
    ls -la $SPA_PATH | head -10
else
    print_warning "SPA directory does not exist yet: $SPA_PATH"
    echo "It will be created during deployment"
fi
echo ""

# Check Nginx configuration
echo "Checking Nginx configuration..."
NGINX_SITE="/etc/nginx/sites-available/portmanagement-frontend"

if [ -f "$NGINX_SITE" ]; then
    print_success "Nginx site configuration exists"
    
    if [ -L /etc/nginx/sites-enabled/portmanagement-frontend ]; then
        print_success "Site is enabled"
    else
        print_warning "Site is NOT enabled"
        echo "Enable with: sudo ln -s $NGINX_SITE /etc/nginx/sites-enabled/"
    fi
else
    print_warning "Nginx site configuration NOT found"
    echo "It will be created during deployment"
fi
echo ""

# Test Nginx configuration
echo "Testing Nginx configuration..."
if sudo nginx -t 2>&1 | grep -q "syntax is ok"; then
    print_success "Nginx configuration is valid"
else
    print_error "Nginx configuration has errors"
    sudo nginx -t
fi
echo ""

# Check port 80 availability
echo "Checking port 80..."
if sudo lsof -i :80 > /dev/null 2>&1; then
    print_success "Port 80 is in use (expected)"
    sudo lsof -i :80 | grep LISTEN
else
    print_warning "Port 80 is not in use"
fi
echo ""

# Check permissions
echo "Checking permissions..."
if [ -d "$SPA_PATH" ]; then
    OWNER=$(stat -c '%U:%G' $SPA_PATH 2>/dev/null || echo "unknown")
    PERMS=$(stat -c '%a' $SPA_PATH 2>/dev/null || echo "unknown")
    
    echo "Owner: $OWNER (should be www-data:www-data or deploy:deploy)"
    echo "Permissions: $PERMS (should be 755)"
    
    if [ "$OWNER" = "www-data:www-data" ] || [ "$OWNER" = "deploy:deploy" ]; then
        print_success "Ownership is correct"
    else
        print_warning "Ownership might need adjustment"
    fi
fi
echo ""

# Summary
echo "=========================================="
echo "Summary"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Push changes to main branch to trigger deployment"
echo "2. GitHub Actions will:"
echo "   - Build React SPA (npm run build)"
echo "   - Deploy files to $SPA_PATH"
echo "   - Configure Nginx"
echo "   - Reload Nginx"
echo ""
echo "3. Access the application at: http://10.9.10.33/"
echo ""

