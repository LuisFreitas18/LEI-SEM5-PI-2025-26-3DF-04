#!/bin/bash

##############################################################################
# Frontend Deployment Diagnostic Script
# Run this on the VM to diagnose why frontend isn't updating
##############################################################################

set -e

echo "=========================================="
echo "🔍 Frontend Deployment Diagnostics"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }

SPA_PATH="/var/www/portmanagement-spa"

# 1. Check if SPA directory exists and has files
echo "1️⃣  Checking SPA directory..."
if [ -d "$SPA_PATH" ]; then
    print_success "SPA directory exists"
    
    if [ -f "$SPA_PATH/index.html" ]; then
        print_success "index.html exists"
        
        # Check file timestamp
        TIMESTAMP=$(stat -c '%y' "$SPA_PATH/index.html" 2>/dev/null || stat -f '%Sm' "$SPA_PATH/index.html")
        echo "   Last modified: $TIMESTAMP"
        
        # Check file size
        SIZE=$(du -h "$SPA_PATH/index.html" | cut -f1)
        echo "   Size: $SIZE"
        
    else
        print_error "index.html NOT FOUND!"
        echo "   This means the deployment didn't copy the files."
    fi
    
    # List all files with timestamps
    echo ""
    echo "   Recent files in $SPA_PATH:"
    ls -lht "$SPA_PATH" | head -15
    
else
    print_error "SPA directory DOES NOT EXIST: $SPA_PATH"
    echo "   The deployment step didn't create it or failed silently."
fi
echo ""

# 2. Check Nginx configuration
echo "2️⃣  Checking Nginx configuration..."
NGINX_CONF="/etc/nginx/sites-available/portmanagement-frontend"

if [ -f "$NGINX_CONF" ]; then
    print_success "Nginx config exists"
    
    # Show root directive
    ROOT=$(grep -E "^\s*root" "$NGINX_CONF" | head -1)
    echo "   $ROOT"
    
    # Check if enabled
    if [ -L /etc/nginx/sites-enabled/portmanagement-frontend ]; then
        print_success "Site is enabled"
    else
        print_error "Site is NOT enabled in sites-enabled!"
        echo "   Run: sudo ln -sf $NGINX_CONF /etc/nginx/sites-enabled/"
    fi
else
    print_error "Nginx config NOT FOUND: $NGINX_CONF"
    echo "   The deployment didn't copy the nginx configuration."
fi
echo ""

# 3. Test Nginx configuration
echo "3️⃣  Testing Nginx configuration..."
if sudo nginx -t 2>&1 | grep -q "syntax is ok"; then
    print_success "Nginx config is valid"
else
    print_error "Nginx config has ERRORS:"
    sudo nginx -t
fi
echo ""

# 4. Check Nginx is running
echo "4️⃣  Checking Nginx status..."
if sudo systemctl is-active --quiet nginx; then
    print_success "Nginx is RUNNING"
    
    # Check when last reloaded
    NGINX_PID=$(pgrep -o nginx)
    if [ -n "$NGINX_PID" ]; then
        NGINX_START=$(ps -p $NGINX_PID -o lstart=)
        echo "   Started: $NGINX_START"
    fi
else
    print_error "Nginx is NOT RUNNING!"
    echo "   Start with: sudo systemctl start nginx"
fi
echo ""

# 5. Check port 80
echo "5️⃣  Checking port 80..."
if sudo lsof -i :80 > /dev/null 2>&1; then
    print_success "Port 80 is listening"
    sudo lsof -i :80 | grep LISTEN
else
    print_error "Port 80 is NOT listening!"
    echo "   Nginx might not be configured correctly or is not running."
fi
echo ""

# 6. Check file permissions
echo "6️⃣  Checking file permissions..."
if [ -d "$SPA_PATH" ]; then
    OWNER=$(stat -c '%U:%G' "$SPA_PATH" 2>/dev/null || stat -f '%Su:%Sg' "$SPA_PATH")
    PERMS=$(stat -c '%a' "$SPA_PATH" 2>/dev/null || stat -f '%Lp' "$SPA_PATH")
    
    echo "   Owner: $OWNER"
    echo "   Permissions: $PERMS"
    
    if [ "$OWNER" = "www-data:www-data" ] || [ "$OWNER" = "nginx:nginx" ] || [ "$OWNER" = "deploy:deploy" ]; then
        print_success "Ownership looks correct"
    else
        print_warning "Ownership might be wrong"
        echo "   Expected: www-data:www-data"
        echo "   Run: sudo chown -R www-data:www-data $SPA_PATH"
    fi
    
    if [ "$PERMS" = "755" ] || [ "$PERMS" = "775" ]; then
        print_success "Permissions look correct"
    else
        print_warning "Permissions might be wrong"
        echo "   Expected: 755"
        echo "   Run: sudo chmod -R 755 $SPA_PATH"
    fi
fi
echo ""

# 7. Test actual HTTP response
echo "7️⃣  Testing HTTP response..."
if curl -f -s http://localhost/ > /tmp/frontend-test.html 2>/dev/null; then
    print_success "Frontend is accessible"
    
    # Check if it's actually HTML
    if grep -q "<!doctype html>" /tmp/frontend-test.html || grep -q "<!DOCTYPE html>" /tmp/frontend-test.html; then
        print_success "Response is HTML"
        
        # Check for React root
        if grep -q "root" /tmp/frontend-test.html; then
            print_success "React root element found"
        else
            print_warning "React root element not found in HTML"
        fi
        
        # Show first few lines
        echo ""
        echo "   First lines of response:"
        head -10 /tmp/frontend-test.html | sed 's/^/   /'
        
    else
        print_error "Response is NOT HTML!"
        echo "   Got:"
        head -5 /tmp/frontend-test.html
    fi
else
    print_error "Cannot access frontend at http://localhost/"
    echo "   This means Nginx is not serving the SPA correctly."
fi
echo ""

# 8. Check browser cache issue
echo "8️⃣  Checking for cache-busting..."
if [ -f "$SPA_PATH/index.html" ]; then
    # Check if assets have hashes in filenames
    if grep -q "assets/.*-[a-f0-9]\{8\}\.js" "$SPA_PATH/index.html" 2>/dev/null; then
        print_success "Assets have cache-busting hashes"
    else
        print_warning "Assets might not have cache-busting hashes"
        echo "   Users might see old cached version."
        echo "   Tell users to hard refresh: Ctrl+Shift+R"
    fi
    
    # Check if there are actual asset files
    if [ -d "$SPA_PATH/assets" ]; then
        ASSET_COUNT=$(find "$SPA_PATH/assets" -type f | wc -l)
        print_success "Found $ASSET_COUNT asset files"
        
        echo "   Recent assets:"
        ls -lht "$SPA_PATH/assets" | head -5 | sed 's/^/   /'
    else
        print_error "Assets directory NOT FOUND!"
        echo "   Build might have failed or files weren't copied."
    fi
fi
echo ""

# 9. Check GitHub Actions logs (if available)
echo "9️⃣  Quick deployment check..."
if [ -f "/var/www/portmanagement-spa/deployment-info.txt" ]; then
    cat /var/www/portmanagement-spa/deployment-info.txt
else
    print_info "No deployment info file found"
fi
echo ""

# 10. Check Nginx access logs
echo "🔟 Recent Nginx access logs..."
if [ -f /var/log/nginx/access.log ]; then
    echo "   Last 5 requests:"
    sudo tail -5 /var/log/nginx/access.log | sed 's/^/   /'
else
    print_warning "No access log found"
fi
echo ""

# Summary and recommendations
echo "=========================================="
echo "📋 DIAGNOSIS SUMMARY"
echo "=========================================="
echo ""

# Determine most likely issue
ISSUES=0

if [ ! -d "$SPA_PATH" ] || [ ! -f "$SPA_PATH/index.html" ]; then
    echo "🔴 CRITICAL: SPA files are missing!"
    echo "   → The deployment step that copies files didn't work"
    echo "   → Check GitHub Actions logs for 'Deploy React SPA' step"
    ((ISSUES++))
fi

if [ ! -f "$NGINX_CONF" ]; then
    echo "🔴 CRITICAL: Nginx configuration is missing!"
    echo "   → The nginx config wasn't copied to the VM"
    echo "   → Manually copy spa/portmanagement-frontend.conf"
    ((ISSUES++))
fi

if ! sudo systemctl is-active --quiet nginx; then
    echo "🔴 CRITICAL: Nginx is not running!"
    echo "   → Run: sudo systemctl start nginx"
    ((ISSUES++))
fi

if [ -f "$SPA_PATH/index.html" ]; then
    FILE_AGE=$(find "$SPA_PATH/index.html" -mmin +30 2>/dev/null | wc -l)
    if [ "$FILE_AGE" -eq 1 ]; then
        echo "🟡 WARNING: index.html is older than 30 minutes"
        echo "   → Files might not have been updated in latest deployment"
        echo "   → Check if deployment ran successfully"
        ((ISSUES++))
    fi
fi

if [ $ISSUES -eq 0 ]; then
    echo "✅ No critical issues found!"
    echo ""
    echo "If frontend still shows old version:"
    echo "1. Clear browser cache (Ctrl+Shift+R)"
    echo "2. Check browser console for errors (F12)"
    echo "3. Verify API connectivity"
    echo "4. Check if you're accessing the correct URL: http://10.9.10.33/"
fi

echo ""
echo "=========================================="
echo "🔧 QUICK FIXES"
echo "=========================================="
echo ""
echo "Force reload Nginx:"
echo "  sudo systemctl reload nginx"
echo ""
echo "Manually trigger a new deployment:"
echo "  1. Make a small change to any file"
echo "  2. git add . && git commit -m 'trigger deployment' && git push"
echo ""
echo "Check GitHub Actions:"
echo "  https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04/actions"
echo ""
echo "View detailed Nginx logs:"
echo "  sudo tail -50 /var/log/nginx/error.log"
echo "  sudo tail -50 /var/log/nginx/access.log"
echo ""

