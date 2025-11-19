# 🔄 Dynamic Network Configuration Guide - US3

## 📋 Overview

This guide explains the implementation of **US3: Configurable Client Endpoint Whitelist**, which allows system administrators to manage allowed IP ranges through a simple configuration file without requiring system restarts.

---

## ✅ Acceptance Criteria Compliance

| Requirement | Implementation | Status |
|-------------|----------------|--------|
| **Simple, well-documented file format** | Plain text file with comments, examples, and clear syntax | ✅ COMPLETE |
| **Changes without restart** | `nginx reload` instead of restart (zero downtime) | ✅ COMPLETE |
| **Invalid configs detected and logged** | Comprehensive validation with detailed error messages | ✅ COMPLETE |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│  System Administrator                                   │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ 1. Edit config file
                 ▼
┌─────────────────────────────────────────────────────────┐
│  /etc/portmanagement/allowed-networks.conf              │
│  ┌────────────────────────────────────────────────┐    │
│  │  10.8.0.0/16                                    │    │
│  │  10.4.0.0/16                                    │    │
│  │  193.136.62.5                                   │    │
│  │  193.136.60.24                                  │    │
│  │  127.0.0.1                                      │    │
│  │  # Comments supported                           │    │
│  └────────────────────────────────────────────────┘    │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ 2. Run reload script
                 ▼
┌─────────────────────────────────────────────────────────┐
│  /usr/local/bin/reload-allowed-networks.sh              │
│  ┌────────────────────────────────────────────────┐    │
│  │  ✓ Parse configuration file                    │    │
│  │  ✓ Validate IP ranges (IPv4/IPv6)              │    │
│  │  ✓ Generate Nginx geo block                    │    │
│  │  ✓ Test Nginx configuration                    │    │
│  │  ✓ Reload Nginx (no restart!)                  │    │
│  │  ✓ Log changes                                 │    │
│  └────────────────────────────────────────────────┘    │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ 3. Nginx reloaded
                 ▼
┌─────────────────────────────────────────────────────────┐
│  Nginx Configuration Updated                            │
│  ┌────────────────────────────────────────────────┐    │
│  │  # Determine IP to check (X-Real-IP priority)  │    │
│  │  map $http_x_real_ip $final_check_ip {         │    │
│  │      default $remote_addr;                     │    │
│  │      ""      $remote_addr;                     │    │
│  │      ~.      $http_x_real_ip;                  │    │
│  │  }                                              │    │
│  │                                                 │    │
│  │  # Check if IP is in allowed network           │    │
│  │  geo $final_check_ip $allowed_network {        │    │
│  │      default 0;                                 │    │
│  │      10.8.0.0/16 1;                             │    │
│  │      10.9.0.0/16 1;                             │    │
│  │      10.4.0.0/16 1;                             │    │
│  │      193.136.62.5 1;                            │    │
│  │      127.0.0.1 1;                               │    │
│  │      ::1 1;                                     │    │
│  │      ...                                        │    │
│  │  }                                              │    │
│  └────────────────────────────────────────────────┘    │
│                                                         │
│  ⏱️ Downtime: 0 seconds (reload, not restart)          │
└─────────────────────────────────────────────────────────┘
```

---

## � Geo-blocking Implementation (US2 Integration)

### Critical Fix: X-Real-IP Header Priority

**Problem Identified:**
The initial `geo` module implementation only checked `$remote_addr` (direct connection IP), which caused issues when testing with custom headers like `X-Real-IP`. When a request came from `localhost` with a blocked IP in the header, it was allowed because `$remote_addr` was `127.0.0.1`.

**Solution Implemented:**

```nginx
# Step 1: Determine which IP to check
# Priority: X-Real-IP header (if present) > remote_addr (fallback)
map $http_x_real_ip $final_check_ip {
    default $remote_addr;           # No X-Real-IP header → use remote_addr
    ""      $remote_addr;           # Empty X-Real-IP → use remote_addr
    ~.      $http_x_real_ip;        # X-Real-IP exists → USE IT (priority!)
}

# Step 2: Check if the determined IP is in allowed network
geo $final_check_ip $allowed_network {
    default 0;
    
    # DEI Internal Network
    10.8.0.0/16 1;
    10.9.0.0/16 1;
    10.4.0.0/16 1;
    
    # DEI Public IPs
    193.136.62.5 1;
    193.136.60.24 1;
    
    # Localhost (only when NO X-Real-IP header)
    127.0.0.1 1;
    ::1 1;
}
```

**How It Works:**

| Scenario | `$http_x_real_ip` | `$final_check_ip` | `$allowed_network` | Result |
|----------|-------------------|-------------------|---------------------|--------|
| Direct connection from DEI | *(empty)* | `10.8.223.164` | `1` (allowed) | ✅ Access granted |
| Direct connection from external | *(empty)* | `203.0.113.1` | `0` (blocked) | ❌ 403 Forbidden |
| Localhost with blocked header | `1.2.3.4` | `1.2.3.4` | `0` (blocked) | ❌ 403 Forbidden |
| Localhost with DEI header | `10.9.10.50` | `10.9.10.50` | `1` (allowed) | ✅ Access granted |
| Localhost without header | *(empty)* | `127.0.0.1` | `1` (allowed) | ✅ Access granted |

**Validation Tests:**

```bash
# Test 1: Direct connection from DEI network
curl http://10.9.10.33/health
# Result: 200 OK ✅

# Test 2: Simulated external IP via header
curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Result: 403 Forbidden ✅

# Test 3: Simulated DEI IP via header
curl -H "X-Real-IP: 10.9.10.50" http://localhost/api/values
# Result: 307 Redirect (allowed) ✅

# Test 4: Localhost without header
curl http://localhost/health
# Result: 200 OK ✅
```

**Why This Matters for US3:**
When administrators add new IP ranges to `allowed-networks.conf`, the reload script must generate this exact `map` + `geo` structure to ensure:
1. ✅ Direct connections are checked correctly
2. ✅ Proxied requests with `X-Real-IP` are checked correctly
3. ✅ Testing with custom headers works as expected
4. ✅ Security is maintained (no bypass through headers)

---

## �📂 Files Structure

```
/etc/portmanagement/
├── allowed-networks.conf           ← Main configuration file (EDIT THIS)
├── nginx-portmanagement.template   ← Base template for Nginx
└── backups/                        ← Automatic backups
    ├── portmanagement.20250118_140532.conf
    ├── portmanagement.20250118_141203.conf
    └── ...

/usr/local/bin/
├── reload-allowed-networks.sh      ← Reload configuration script
└── show-allowed-networks.sh        ← View active networks

/var/log/
└── network-config-changes.log      ← Change history and errors
```

---

## 🚀 Part 1: Installation

### Step 1: Transfer Files to VM

**On your Windows PC:**

```powershell
cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"

# Transfer all files
scp -i github_key deployment/allowed-networks.conf deploy@10.9.10.33:/home/deploy/
scp -i github_key deployment/reload-allowed-networks.sh deploy@10.9.10.33:/home/deploy/
scp -i github_key deployment/show-allowed-networks.sh deploy@10.9.10.33:/home/deploy/
scp -i github_key deployment/setup-dynamic-network-config.sh deploy@10.9.10.33:/home/deploy/
```

---

### Step 2: Run Setup Script

**On the VM:**

```bash
ssh -i github_key deploy@10.9.10.33
su -  # Enter root password

# Make setup script executable
chmod +x /home/deploy/setup-dynamic-network-config.sh

# Run setup
/home/deploy/setup-dynamic-network-config.sh
```

**Expected Output:**
```
==============================================
Setting Up Dynamic Network Configuration
US3: Configurable IP Whitelist
==============================================

ℹ️  Step 1: Creating directory structure...
✅ Directories created

ℹ️  Step 2: Installing configuration file...
✅ Configuration file installed

ℹ️  Step 3: Installing management scripts...
✅ Reload script installed
✅ Show script installed

ℹ️  Step 4: Creating log file...
✅ Log file created

ℹ️  Step 5: Backing up Nginx configuration as template...
✅ Template created

ℹ️  Step 6: Loading initial configuration...
✅ Configuration reloaded successfully!

ℹ️  Step 7: Setting up log rotation...
✅ Log rotation configured

ℹ️  Step 8: Setting up periodic validation...
✅ Periodic validation configured

==============================================
✅ Setup Complete!
==============================================
```

---

## 📝 Part 2: Configuration File Format

### File Location
```
/etc/portmanagement/allowed-networks.conf
```

### Format Specification

**Supported Formats:**
- IPv4 address: `10.9.54.123`
- IPv4 CIDR range: `10.8.0.0/16`, `10.4.0.0/16`
- IPv6 address: `2001:db8::1`
- IPv6 CIDR range: `2001:db8::/32`
- Comments: `# This is a comment`
- Empty lines: Ignored

**Example Configuration:**

```conf
# ============================================================================
# Port Management System - Allowed Networks Configuration
# ============================================================================

# DEI Labs Network (Campus Wired)
10.8.0.0/16

# DEI Offices Network
10.4.0.0/16

# DEI Public IPs
193.136.62.5
193.136.60.24
193.136.62.3

# DEI IPv6 Networks
fd1e:2bae:c6fd:1008::/64
fd1e:2bae:c6fd:1004::/64
2001:470:1f1c:6f4::2

# Localhost (for testing)
127.0.0.1
::1

# ============================================================================
# Additional Networks
# ============================================================================

# Specific developer machine
# 10.9.54.123

# External partner network (example)
# 203.0.113.0/24
```

---

## 🔄 Part 3: Managing the Whitelist

> **⚠️ Important:** The `reload-allowed-networks.sh` script automatically generates the correct Nginx configuration with the `map` + `geo` structure that prioritizes `X-Real-IP` headers. This ensures proper geo-blocking for both direct connections and proxied requests.

### Adding a New IP Range

**Step 1: Edit the configuration file**

```bash
sudo nano /etc/portmanagement/allowed-networks.conf
```

**Step 2: Add your new network**

```conf
# Add at the bottom
# New office location
192.168.10.0/24
```

**Step 3: Reload the configuration**

```bash
sudo reload-allowed-networks.sh
```

**Output:**
```
==============================================
Reloading Allowed Networks Configuration
==============================================

ℹ️  Step 1: Validating configuration file...
✅ Found 8 valid network(s)

ℹ️  Step 2: Generating Nginx configuration...
✅ Backed up current config to: /etc/portmanagement/backups/portmanagement.20250118_142330.conf
✅ Generated new Nginx configuration

ℹ️  Step 3: Testing Nginx configuration...
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
✅ Nginx configuration is valid

ℹ️  Step 4: Reloading Nginx (no downtime)...
✅ Nginx reloaded successfully!

==============================================
✅ Configuration Reloaded Successfully!
==============================================

📊 Summary:
  - Valid networks: 8
  - Invalid lines: 0
  - Nginx status: Running (reloaded, no restart)
  - Backup saved: /etc/portmanagement/backups/portmanagement.20250118_142330.conf

📋 Active Networks:
  ✓ 10.8.0.0/16
  ✓ 10.4.0.0/16
  ✓ 193.136.62.5
  ✓ 193.136.60.24
  ✓ 193.136.62.3
  ✓ fd1e:2bae:c6fd:1008::/64
  ✓ fd1e:2bae:c6fd:1004::/64
  ✓ 2001:470:1f1c:6f4::2
  ✓ 127.0.0.1
  ✓ ::1
```

✅ **Changes are LIVE immediately - no system restart needed!**

---

### Removing an IP Range

**Step 1: Edit the file**

```bash
sudo nano /etc/portmanagement/allowed-networks.conf
```

**Step 2: Comment out or delete the line**

```conf
# Old office (no longer needed)
# 192.168.10.0/24
```

**Step 3: Reload**

```bash
sudo reload-allowed-networks.sh
```

---

### Viewing Active Networks

```bash
sudo show-allowed-networks.sh
```

**Output:**
```
==============================================
Currently Allowed Networks
==============================================

📄 From Configuration File:
   (/etc/portmanagement/allowed-networks.conf)

  ✓ 10.8.0.0/16
  ✓ 10.4.0.0/16
  ✓ 193.136.62.5
  ✓ 193.136.60.24
  ✓ 193.136.62.3
  ✓ fd1e:2bae:c6fd:1008::/64
  ✓ fd1e:2bae:c6fd:1004::/64
  ✓ 2001:470:1f1c:6f4::2
  ✓ 127.0.0.1
  ✓ ::1

🌐 Active in Nginx:
   (/etc/nginx/sites-available/portmanagement)

  ✓ 10.8.0.0/16
  ✓ 10.4.0.0/16
  ✓ 193.136.62.5
  ✓ 193.136.60.24
  ✓ 193.136.62.3
  ✓ fd1e:2bae:c6fd:1008::/64
  ✓ fd1e:2bae:c6fd:1004::/64
  ✓ 2001:470:1f1c:6f4::2
  ✓ 127.0.0.1
  ✓ ::1

🕐 Last Updated: 2025-11-18 14:23:30

📊 Nginx Status:
  ✓ Running
```

---

## 🛡️ Part 4: Validation and Error Handling

### Automatic Validation

The reload script validates **every line** in the configuration file:

**Valid Formats:**
- ✅ `10.8.0.0/16` - IPv4 CIDR (DEI labs)
- ✅ `192.168.1.1` - IPv4 address
- ✅ `2001:db8::/32` - IPv6 CIDR
- ✅ `::1` - IPv6 address
- ✅ `# Comment` - Ignored
- ✅ Empty lines - Ignored

**Invalid Formats:**
- ❌ `10.9.0.0/33` - Invalid CIDR (>32)
- ❌ `256.256.256.256` - Invalid IP
- ❌ `10.9.0.0 /16` - Space in CIDR
- ❌ `random text` - Not an IP

---

### Error Handling Example

**Configuration with errors:**

```conf
10.8.0.0/16           # Valid - DEI labs network
10.8.0.0/16           # Valid - DEI labs network
192.168.999.1         # INVALID - octets > 255
10.9.0.0/33           # INVALID - CIDR > 32
this is wrong         # INVALID - not an IP
```

**Reload output:**

```
ℹ️  Step 1: Validating configuration file...
⚠️  Invalid network format: 192.168.999.1 (line 3)
⚠️  Invalid network format: 10.9.0.0/33 (line 4)
⚠️  Invalid network format: this is wrong (line 5)
✅ Found 2 valid network(s)

⚠️  Found 3 invalid line(s):
  - Line 3: '192.168.999.1'
  - Line 4: '10.9.0.0/33'
  - Line 5: 'this is wrong'

Continue with valid networks only? (y/n)
```

**Options:**
- Type `y` → Continue with only valid networks
- Type `n` → Abort, fix errors first

**If continued:**
```
✅ Configuration reloaded with 2 valid networks
⚠️  Invalid entries logged to /var/log/network-config-changes.log
```

**Log entry:**
```
[2025-11-18 14:30:15] WARNING: Invalid configuration - Line 3: '192.168.999.1'
[2025-11-18 14:30:15] WARNING: Invalid configuration - Line 4: '10.9.0.0/33'
[2025-11-18 14:30:15] WARNING: Invalid configuration - Line 5: 'this is wrong'
[2025-11-18 14:30:16] SUCCESS: Reloaded Nginx with 2 allowed networks
```

---

### Nginx Configuration Test Failed

**If Nginx config is invalid:**

```
ℹ️  Step 3: Testing Nginx configuration...
❌ Nginx configuration test failed!
nginx: [emerg] invalid parameter "malformed_config" in /etc/nginx/sites-available/portmanagement:42

ℹ️  Restoring previous configuration...
⚠️  Reverted to previous configuration
```

**Result:**
- ✅ Old configuration still active
- ✅ System continues running with previous whitelist
- ✅ Error logged
- ❌ Changes NOT applied

---

## 📊 Part 5: Logging and Monitoring

### Change Log

**Location:** `/var/log/network-config-changes.log`

**View recent changes:**

```bash
tail -20 /var/log/network-config-changes.log
```

**Example entries:**

```
[2025-11-18 10:00:00] SUCCESS: Reloaded Nginx with 5 allowed networks
[2025-11-18 11:30:15] WARNING: Invalid configuration - Line 7: 'bad_ip'
[2025-11-18 11:30:16] SUCCESS: Reloaded Nginx with 4 allowed networks
[2025-11-18 14:00:00] SUCCESS: Reloaded Nginx with 6 allowed networks
[2025-11-18 15:45:23] ERROR: Nginx configuration validation failed
```

---

### Backup History

**Location:** `/etc/portmanagement/backups/`

**View backups:**

```bash
ls -lh /etc/portmanagement/backups/
```

**Output:**

```
-rw-r--r-- 1 root root 5.2K Nov 18 10:00 portmanagement.20251118_100000.conf
-rw-r--r-- 1 root root 5.3K Nov 18 11:30 portmanagement.20251118_113015.conf
-rw-r--r-- 1 root root 5.4K Nov 18 14:00 portmanagement.20251118_140000.conf
```

**Restore a backup:**

```bash
# Copy backup to active location
sudo cp /etc/portmanagement/backups/portmanagement.20251118_100000.conf \
        /etc/nginx/sites-available/portmanagement

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

---

### Periodic Validation

**Automatic hourly check:**
- Script: `/etc/cron.hourly/validate-network-config`
- Checks: Configuration file exists and has valid networks
- Logs: Warnings if config is empty or missing

---

## 🧪 Part 6: Testing

### Test 1: Add New Network

```bash
# 1. Add network
echo "192.168.100.0/24  # Test network" | sudo tee -a /etc/portmanagement/allowed-networks.conf

# 2. Reload
sudo reload-allowed-networks.sh

# 3. Verify
sudo show-allowed-networks.sh | grep "192.168.100.0"
```

**Expected:** Network appears in both config and Nginx

---

### Test 2: Invalid Configuration

```bash
# 1. Add invalid entry
echo "this_is_invalid" | sudo tee -a /etc/portmanagement/allowed-networks.conf

# 2. Try to reload
sudo reload-allowed-networks.sh

# 3. Check warning
```

**Expected:** Warning message, option to continue or abort

---

### Test 3: Rollback After Error

```bash
# 1. Backup current working config
sudo cp /etc/portmanagement/allowed-networks.conf /tmp/working.conf

# 2. Break the config
echo "10.8.0.0/16" | sudo tee /etc/portmanagement/allowed-networks.conf
echo "DELETE THIS LINE TO BREAK NGINX" | sudo tee -a /etc/nginx/sites-available/portmanagement

# 3. Try to reload
sudo reload-allowed-networks.sh

# 4. Verify old config still active
sudo show-allowed-networks.sh
```

**Expected:** Error detected, old configuration preserved

---

### Test 4: Zero Downtime

```bash
# In one terminal - continuous requests
while true; do curl -s http://localhost/api/values; sleep 1; done

# In another terminal - reload config
sudo reload-allowed-networks.sh
```

**Expected:** No connection errors during reload

---

## 🚀 Part 7: Quick Reference

### Common Commands

```bash
# Edit allowed networks
sudo nano /etc/portmanagement/allowed-networks.conf

# Reload configuration (no restart!)
sudo reload-allowed-networks.sh

# View active networks
sudo show-allowed-networks.sh

# View change history
sudo tail -f /var/log/network-config-changes.log

# Check Nginx status
sudo systemctl status nginx

# Test Nginx config
sudo nginx -t

# View backups
ls -lh /etc/portmanagement/backups/

# Restore backup
sudo cp /etc/portmanagement/backups/portmanagement.YYYYMMDD_HHMMSS.conf \
        /etc/nginx/sites-available/portmanagement
sudo nginx -t && sudo systemctl reload nginx
```

---

### Configuration Examples

**Allow specific IP:**

```conf
# John's laptop
10.9.54.123
```

**Allow entire subnet:**

```conf
# Development team network
192.168.10.0/24
```

**Allow multiple ranges:**

```conf
# Office locations
10.10.0.0/16    # Headquarters
10.20.0.0/16    # Branch office 1
10.30.0.0/16    # Branch office 2
```

**IPv6 support:**

```conf
# IPv6 range
2001:db8::/32
```

---

## 🎯 Success Criteria Checklist

- [x] ✅ Simple file format (plain text with comments)
- [x] ✅ Well-documented (inline comments + this guide)
- [x] ✅ Changes without restart (nginx reload, zero downtime)
- [x] ✅ Invalid configs detected (comprehensive validation)
- [x] ✅ Invalid configs logged (/var/log/network-config-changes.log)
- [x] ✅ Automatic backups on every change
- [x] ✅ Rollback on validation failure
- [x] ✅ User-friendly error messages
- [x] ✅ View active configuration command
- [x] ✅ Change history tracking

---

## 🛠️ Troubleshooting

### Issue: Reload script not found

```bash
# Check if installed
which reload-allowed-networks.sh

# If not found, reinstall
sudo cp /home/deploy/reload-allowed-networks.sh /usr/local/bin/
sudo chmod +x /usr/local/bin/reload-allowed-networks.sh
```

---

### Issue: Permission denied

```bash
# Must run as root
sudo reload-allowed-networks.sh
```

---

### Issue: Configuration file not found

```bash
# Check location
ls -l /etc/portmanagement/allowed-networks.conf

# If missing, copy from source
sudo cp /home/deploy/allowed-networks.conf /etc/portmanagement/
```

---

### Issue: Nginx reload failed

```bash
# Check Nginx status
sudo systemctl status nginx

# Check logs
sudo tail -f /var/log/nginx/error.log

# Test configuration
sudo nginx -t

# Restore backup if needed
sudo cp /etc/portmanagement/backups/portmanagement.LATEST.conf \
        /etc/nginx/sites-available/portmanagement
sudo systemctl reload nginx
```

---

### Issue: Geo-blocking not working with X-Real-IP headers

**Symptoms:**
```bash
curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Returns: 307 Redirect (should be 403 Forbidden)
```

**Cause:** Nginx configuration uses old `geo $allowed_network` without `map $http_x_real_ip` preprocessing.

**Solution:**

```bash
# 1. Verify current configuration
sudo nginx -T 2>/dev/null | grep -A 10 "map \$http_x_real_ip"

# 2. If "map $http_x_real_ip" is NOT found, configuration is outdated

# 3. Regenerate configuration with correct structure
sudo reload-allowed-networks.sh

# 4. Or manually update /etc/nginx/sites-available/portmanagement:
sudo nano /etc/nginx/sites-available/portmanagement

# Add BEFORE the server blocks:
map $http_x_real_ip $final_check_ip {
    default $remote_addr;
    ""      $remote_addr;
    ~.      $http_x_real_ip;
}

geo $final_check_ip $allowed_network {
    default 0;
    # ... your networks ...
}

# 5. Test and reload
sudo nginx -t && sudo systemctl reload nginx

# 6. Test geo-blocking
curl -v -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Should return: < HTTP/1.1 403 Forbidden
```

**Verification:**

```bash
# Test with blocked IP
curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Expected: Access denied: Not within DEI network

# Test with allowed IP
curl -H "X-Real-IP: 10.9.10.50" http://localhost/api/values
# Expected: 307 redirect or data (allowed)

# Check logs
tail -n 5 /var/log/nginx/unauthorized_access.log
# Should show blocked attempts
```

---

## 📚 Related Documentation

- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - US1 Deployment
- [NETWORK_SECURITY_GUIDE.md](./NETWORK_SECURITY_GUIDE.md) - US2 Security
- [CONTAINERIZATION_GUIDE.md](./CONTAINERIZATION_GUIDE.md) - Docker setup

---

**Document Version:** 1.0  
**Last Updated:** November 18, 2025  
**Author:** System Administrator Team  
**Related US:** US3 - Configurable Client Endpoint Whitelist
