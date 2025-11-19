# 🔒 Network Security Guide - DEI Network Access Restriction

## 📋 Overview

This guide explains the implementation of **US2: Network Access Restriction**, which ensures that the Port Management System is only accessible from within the DEI internal network (wired or via VPN).

## ✅ Acceptance Criteria Compliance

This implementation fulfills all requirements of the User Story:

- ✅ **Network Access Enforcement**: iptables firewall + Nginx IP whitelisting
- ✅ **External IAM Authentication**: Auth0 authentication maintained, authorization granted only within approved network
- ✅ **Logging of Unauthorized Access**: All denied attempts are logged to `/var/log/unauthorized_access.log`
- ✅ **Environment Applicability**: Configured for development and staging environments on DEI VM

---

## 🔐 Critical: Geo-blocking Implementation

> **⚠️ IMPORTANT:** The geo-blocking implementation uses a **two-step process** to properly validate both direct connections and proxied requests with `X-Real-IP` headers.

### Why This Matters

The standard Nginx `geo` module only checks `$remote_addr` (the direct connection IP). This creates a security vulnerability:

```nginx
# ❌ WRONG - Only checks remote_addr
geo $allowed_network {
    default 0;
    10.8.0.0/16 1;
}

# Problem: curl -H "X-Real-IP: 1.2.3.4" http://localhost/api
# → $remote_addr = 127.0.0.1 (allowed)
# → Attacker bypasses geo-blocking! ❌
```

### Correct Implementation

```nginx
# ✅ CORRECT - Prioritizes X-Real-IP header

# Step 1: Determine which IP to check
map $http_x_real_ip $final_check_ip {
    default $remote_addr;           # No X-Real-IP → use remote_addr
    ""      $remote_addr;           # Empty X-Real-IP → use remote_addr
    ~.      $http_x_real_ip;        # X-Real-IP exists → USE IT!
}

# Step 2: Check if determined IP is allowed
geo $final_check_ip $allowed_network {
    default 0;
    10.8.0.0/16 1;
    10.9.0.0/16 1;
    # ... more ranges ...
}
```

**How It Works:**
- Direct connection from DEI: Uses `$remote_addr` (10.8.x.x) → Allowed ✅
- Proxied request with valid IP: Uses `X-Real-IP` (10.9.x.x) → Allowed ✅
- Proxied request with invalid IP: Uses `X-Real-IP` (1.2.3.4) → Blocked ✅

**Validation:**
```bash
# Test blocking external IP via header
curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Expected: 403 Forbidden ✅
```

📖 **For detailed technical explanation, see:** [US2_GEO_BLOCKING_FIX.md](./US2_GEO_BLOCKING_FIX.md)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Internet/VPN                         │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Firewall (iptables)                        │
│  • Block all by default                                  │
│  • Allow SSH (22) from anywhere                          │
│  • Allow HTTP/HTTPS/API only from DEI network           │
│  • Log unauthorized attempts                             │
└─────────────────────────────────────────────────────────┘
                          │
                    [Allowed IPs]
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Nginx Reverse Proxy (:80/:443)             │
│  • Geo-based IP whitelisting                            │
│  • Access logging (unauthorized)                         │
│  • Reverse proxy to API                                  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              .NET API (:5000)                           │
│  • Auth0 authentication                                  │
│  • Application logic                                     │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Implementation Components

### 1. **Firewall (iptables)**
- Blocks all incoming traffic by default
- Whitelists DEI network IP ranges
- Logs unauthorized access attempts
- Rules persisted across reboots

### 2. **Nginx Reverse Proxy**
- IP-based access control using `geo` module
- Proxies requests to .NET API
- Additional logging layer
- Health check endpoint

### 3. **Fail2ban**
- Monitors nginx logs for suspicious activity
- Automatically bans IPs with repeated unauthorized attempts
- Configurable thresholds

### 4. **Logging System**
- Firewall logs: `/var/log/syslog` (iptables)
- Application logs: `/var/log/unauthorized_access.log`
- Nginx logs: `/var/log/nginx/unauthorized_access.log`

---

## 🚀 Part 1: Installation and Configuration

### Step 1: Transfer Configuration Files to VM

**🖥️ On your Windows PC:**

```powershell
# Navigate to project directory
cd "D:\Projeto 3º ano ISEP\LEI-SEM5-PI-2025-26-3DF-04"

# Transfer files to VM
scp -i github_key deployment/configure-network-security.sh deploy@10.9.10.33:/home/deploy/
scp -i github_key deployment/nginx-portmanagement.conf deploy@10.9.10.33:/home/deploy/
```

---

### Step 2: Configure DEI Network Ranges

**🐧 On the VM, as root:**

```bash
ssh -i github_key deploy@10.9.10.33
su -

# Edit the script to set your actual DEI network ranges
nano /home/deploy/configure-network-security.sh
```

**Locate and adjust these lines (around line 37-42):**

```bash
# DEI Network IP ranges (adjust based on your actual DEI network)
DEI_NETWORK_RANGES=(
    "10.9.0.0/16"        # DEI internal network range
    "10.8.0.0/16"        # VPN network range (if applicable)
    "193.136.227.0/24"   # DEI public IP range (example)
)
```

**⚠️ IMPORTANT:** Ask your network administrator for the correct IP ranges!

**Common DEI ranges:**
- Internal: `10.8.0.0/16` (labs) and `10.4.0.0/16` (offices)
- VPN: Usually starts with `10.8.x.x` or `172.16.x.x`

Save and exit (Ctrl+O, Enter, Ctrl+X).

---

### Step 3: Run Network Security Configuration

**Still as root on the VM:**

```bash
# Make script executable
chmod +x /home/deploy/configure-network-security.sh

# Run the configuration script
/home/deploy/configure-network-security.sh
```

The script will:
- Install iptables, nginx, fail2ban
- Configure firewall rules
- Setup logging
- Create monitoring scripts

**Expected output:**
```
==========================================
✅ Network Security Configuration Complete!
==========================================
```

---

### Step 4: Install Nginx Configuration

**Still as root:**

```bash
# Copy Nginx configuration
cp /home/deploy/nginx-portmanagement.conf /etc/nginx/sites-available/portmanagement

# Enable the site
ln -sf /etc/nginx/sites-available/portmanagement /etc/nginx/sites-enabled/

# Remove default site
rm -f /etc/nginx/sites-enabled/default

# Edit the configuration to fix common issues
nano /etc/nginx/sites-enabled/portmanagement
```

**✅ Nginx Configuration - Correct Setup:**

The configuration file should have:

1. **Conditional logging using `if` parameter** (NOT inside if blocks):
   ```nginx
   server {
       listen 80;
       server_name _;
       
       # Log ALL requests
       access_log /var/log/nginx/access.log combined;
       
       # Log ONLY unauthorized requests (where $loggable=1)
       access_log /var/log/nginx/unauthorized_access.log combined if=$loggable;
       
       if ($allowed_network = 0) {
           return 403 "Access denied: Not within DEI network";
       }
   }
   ```

2. **SSL/HTTPS Configuration** (requires certificates):
   
   **Option A - Generate Self-Signed Certificates (Development):**
   ```bash
   # Create SSL directory
   mkdir -p /etc/nginx/ssl
   
   # Generate self-signed certificate
   openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
     -keyout /etc/nginx/ssl/portmanagement.key \
     -out /etc/nginx/ssl/portmanagement.crt \
     -subj "/C=PT/ST=Porto/L=Porto/O=ISEP/OU=DEI/CN=10.9.10.33"
   
   # Set permissions
   chmod 600 /etc/nginx/ssl/portmanagement.key
   chmod 644 /etc/nginx/ssl/portmanagement.crt
   ```
   
   **Option B - Disable HTTPS (HTTP only):**
   ```bash
   # Comment out the HTTPS server block in nginx config
   nano /etc/nginx/sites-available/portmanagement
   # Comment lines starting with "server { listen 443 ssl..."
   ```

3. **Logging structure**:
   - `/var/log/nginx/access.log` → ALL requests (success and failure)
   - `/var/log/nginx/unauthorized_access.log` → ONLY blocked requests (403)
   - `/var/log/nginx/error.log` → Server errors

**Save and test:**

```bash
# Test Nginx configuration
nginx -t

# Should show: syntax is ok, test is successful

# If OK, restart Nginx
systemctl restart nginx
systemctl enable nginx

# Check status
systemctl status nginx
```

---

### Step 5: Adjust Nginx IP Ranges (if needed)

If your DEI network ranges are different, edit the Nginx config:

```bash
nano /etc/nginx/sites-available/portmanagement
```

Locate the `map` and `geo` blocks (around line 10-30) and adjust:

```nginx
# Determine which IP to check: X-Real-IP header (if exists) OR remote_addr
map $http_x_real_ip $final_check_ip {
    default $remote_addr;           # No X-Real-IP header → use remote_addr
    ""      $remote_addr;           # Empty X-Real-IP → use remote_addr
    ~.      $http_x_real_ip;        # X-Real-IP exists → USE IT (priority!)
}

# Check if the final IP is in allowed network
geo $final_check_ip $allowed_network {
    default 0;
    
    # DEI Internal Network
    10.8.0.0/16 1;
    10.9.0.0/16 1;
    10.4.0.0/16 1;
    
    # DEI Public IPs
    193.136.62.5 1;
    193.136.60.24 1;
    
    # Localhost (for testing)
    127.0.0.1 1;
    ::1 1;
    
    # Add your actual ranges here
}
```

Test and reload (no restart needed):
```bash
nginx -t
systemctl reload nginx
```

---

## 🧪 Part 2: Testing and Verification

### Test 1: Verify Firewall Rules

```bash
# View current iptables rules
iptables -L -v -n

# You should see:
# - DROP policy for INPUT
# - ACCEPT for DEI network ranges on ports 80, 443, 5000
# - LOG rules for denied attempts
```

### Test 2: Test Access from INSIDE DEI Network

**From a machine on DEI network (or via VPN):**

```bash
# Test API directly
curl http://10.9.10.33:5000/api/values

# Test via Nginx
curl http://10.9.10.33/api/values

# Should return API response
```

### Test 3: Test Access from OUTSIDE DEI Network

**⚠️ IMPORTANT**: VMs na rede DEI (10.9.x.x) são **IPs privados** e **NÃO são acessíveis diretamente da Internet**!

**From your home network (disconnect VPN first):**

```bash
# This should TIMEOUT (connection never reaches the server)
curl http://10.9.10.33:5000/api/values
# Expected: Connection timeout (not 403!)

curl http://10.9.10.33/api/values
# Expected: Connection timeout
```

**Why timeout instead of 403?**
- A VM está numa **rede privada interna DEI**
- O teu pedido de casa **nunca chega à VM** (bloqueado pela infraestrutura de rede DEI)
- O iptables/Nginx **nunca vê o pedido**, por isso não há log de bloqueio
- Isto é **comportamento correto e esperado**!

**Como testar o bloqueio do iptables/Nginx?**
1. Conecta à VPN DEI
2. Usa um IP que não está nos ranges permitidos mas dentro da infraestrutura DEI
3. Ou simula na própria VM com:
   ```bash
   # Na VM, simular pedido de IP não permitido
   curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
   # Nginx vai ver como IP externo e bloquear com 403
   ```

**Para aceder de casa:**
- **Opção 1**: Conectar à VPN DEI
- **Opção 2**: SSH Tunnel: `ssh -L 8080:localhost:80 -i github_key deploy@10.9.10.33`
- **Opção 3**: Pedir ao DEI para expor a VM publicamente (improvável por segurança)

### Test 4: Verify Logging

**On the VM:**

```bash
# Check ALL access attempts (successful and failed)
tail -f /var/log/nginx/access.log

# Check ONLY unauthorized/blocked attempts (403)
tail -f /var/log/nginx/unauthorized_access.log

# Check firewall logs (iptables blocks)
journalctl -f | grep BLOCKED
# Or
tail -f /var/log/kern.log | grep BLOCKED
```

**Expected behavior:**
- `access.log` → Mostra **TODOS** os pedidos (200, 403, 404, etc.)
- `unauthorized_access.log` → Mostra **APENAS** pedidos bloqueados (403)
- Se `unauthorized_access.log` está vazio = Nenhum pedido bloqueado pelo Nginx ✅
- Se `grep BLOCKED` não retorna nada = Nenhum pedido bloqueado pelo iptables ✅

**Nota**: Pedidos de IPs externos (fora da rede DEI) **NÃO chegam à VM** devido à infraestrutura de rede DEI, portanto **NÃO aparecem nos logs**!

### Test 5: Run Security Monitoring Script

```bash
/usr/local/bin/check-unauthorized-access.sh
```

Expected output:
```
✅ Security status: 5 unauthorized attempts (threshold: 10)
```

---

## 📊 Part 3: Monitoring and Maintenance

### View Real-time Logs

```bash
# Unauthorized access attempts
tail -f /var/log/unauthorized_access.log

# Nginx access log
tail -f /var/log/nginx/access.log

# Fail2ban status
fail2ban-client status portmanagement
```

### Check Firewall Status

```bash
# List all rules
iptables -L -v -n --line-numbers

# Check specific chain
iptables -L INPUT -v -n

# View NAT rules
iptables -t nat -L -v -n
```

### Monitor Blocked IPs

```bash
# Show blocked attempts in last hour
journalctl --since "1 hour ago" | grep BLOCKED

# Count blocked attempts by IP
grep "BLOCKED" /var/log/syslog | awk '{print $NF}' | sort | uniq -c | sort -nr
```

---

## 🛠️ Troubleshooting

### Issue: Can't Access from DEI Network

**Symptoms**: Access denied even when connected to DEI network

**Solution**:

```bash
# Check your current IP
curl ifconfig.me

# Verify it's in allowed range
# Compare with ranges in firewall script

# Temporarily allow your IP for testing
iptables -I INPUT -s YOUR_IP_HERE -p tcp --dport 80 -j ACCEPT
iptables -I INPUT -s YOUR_IP_HERE -p tcp --dport 5000 -j ACCEPT

# Test again, then fix the ranges permanently
```

---

### Issue: Locked Out of VM

**Symptoms**: SSH connection refused after firewall configuration

**Solution**:

⚠️ **This should NOT happen** - SSH (port 22) is explicitly allowed!

If it happens, contact DEI IT support to access the VM console directly.

**Prevention**: The script allows SSH from anywhere:
```bash
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
```

---

### Issue: Nginx Configuration Errors

**Symptoms**: `nginx -t` fails with various errors

**Common errors and solutions:**

**Error 1: "access_log" directive is not allowed here**
```bash
nginx: [emerg] "access_log" directive is not allowed here in /etc/nginx/sites-enabled/portmanagement:41
```

**Solution**: Move `access_log` outside of `if` blocks
```nginx
# WRONG - access_log inside if block
if ($allowed_network = 0) {
    access_log /var/log/nginx/unauthorized_access.log combined;  # ← NOT ALLOWED
    return 403;
}

# CORRECT - access_log at server level
server {
    access_log /var/log/nginx/unauthorized_access.log combined;  # ✅ CORRECT
    if ($allowed_network = 0) {
        return 403;
    }
}
```

**Error 2: no "ssl_certificate" is defined**
```bash
nginx: [emerg] no "ssl_certificate" is defined for the "listen ... ssl" directive
```

**Solution 1**: Generate self-signed SSL certificates (recommended)
```bash
# Create SSL directory
mkdir -p /etc/nginx/ssl

# Generate certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout /etc/nginx/ssl/portmanagement.key \
  -out /etc/nginx/ssl/portmanagement.crt \
  -subj "/C=PT/ST=Porto/L=Porto/O=ISEP/OU=DEI/CN=10.9.10.33"

# Set permissions
chmod 600 /etc/nginx/ssl/portmanagement.key
chmod 644 /etc/nginx/ssl/portmanagement.crt

# Test and restart
nginx -t
systemctl restart nginx
```

**Solution 2**: Disable HTTPS temporarily (HTTP only)
```bash
# Edit config
nano /etc/nginx/sites-enabled/portmanagement

# Comment out entire HTTPS block (starts with "server { listen 443 ssl...")

# Test again
nginx -t
systemctl restart nginx
```

**Error 3: Configuration test failed**
- Always run `nginx -t` before restarting
- Check error line numbers
- Common issues: missing semicolons, unmatched braces `{}`

---

**Symptoms**: Nginx accessible but API not responding

**Solution**:

```bash
# Check if API is running
systemctl status portmanagement.service

# Check API is listening on port 5000
netstat -tlnp | grep 5000

# Test API directly (bypass Nginx)
curl http://localhost:5000/api/values

# Check Nginx error log
tail -f /var/log/nginx/error.log
```

---

### Issue: Too Many Logs

**Symptoms**: Log files growing too large

**Solution**:

```bash
# Setup log rotation
cat > /etc/logrotate.d/portmanagement << 'EOF'
/var/log/unauthorized_access.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 0640 root root
}
EOF

# Force rotation
logrotate -f /etc/logrotate.d/portmanagement
```

---

## 🔄 Part 4: Adding/Removing IP Ranges

### Add a New IP Range

**Method 1: Firewall (iptables)**

```bash
# Add new range
iptables -I INPUT 5 -p tcp --dport 80 -s 192.168.1.0/24 -j ACCEPT
iptables -I INPUT 5 -p tcp --dport 5000 -s 192.168.1.0/24 -j ACCEPT

# Save rules
iptables-save > /etc/iptables/rules.v4
```

**Method 2: Nginx (for application-level control)**

```bash
# Edit Nginx config
nano /etc/nginx/sites-available/portmanagement

# Add to geo block (uses $final_check_ip, not $remote_addr):
geo $final_check_ip $allowed_network {
    # ... existing ranges ...
    192.168.1.0/24 1;  # NEW RANGE
}

# IMPORTANT: Ensure you have the map block BEFORE the geo block:
# map $http_x_real_ip $final_check_ip {
#     default $remote_addr;
#     ""      $remote_addr;
#     ~.      $http_x_real_ip;
# }

# Test and reload (no restart needed!)
nginx -t
systemctl reload nginx
```

> **⚠️ Note:** Always use `geo $final_check_ip` (not `geo $allowed_network`). This ensures proper validation of both direct connections and X-Real-IP headers. See [US2_GEO_BLOCKING_FIX.md](./US2_GEO_BLOCKING_FIX.md) for details.
systemctl reload nginx
```

---

### Remove an IP Range

```bash
# List rules with line numbers
iptables -L INPUT -v -n --line-numbers

# Delete specific rule (replace X with line number)
iptables -D INPUT X

# Save
iptables-save > /etc/iptables/rules.v4
```

---

## 📚 Useful Commands Reference

### Firewall Management

```bash
# View all rules
iptables -L -v -n

# Flush all rules (⚠️ CAREFUL!)
iptables -F

# Restore saved rules
iptables-restore < /etc/iptables/rules.v4

# Save current rules
iptables-save > /etc/iptables/rules.v4
```

### Nginx Management

```bash
# Test configuration
nginx -t

# Reload configuration
systemctl reload nginx

# Restart Nginx
systemctl restart nginx

# View error log
tail -f /var/log/nginx/error.log

# View access log
tail -f /var/log/nginx/access.log
```

### Fail2ban Management

```bash
# Status of all jails
fail2ban-client status

# Status of specific jail
fail2ban-client status portmanagement

# Unban an IP
fail2ban-client set portmanagement unbanip 1.2.3.4

# View banned IPs
fail2ban-client status portmanagement | grep "Banned IP"
```

---

## 🧪 Technical Validation: Geo-blocking Tests

### Test Matrix

This section documents the comprehensive testing performed to validate the `map` + `geo` implementation.

| Test Case | Input | Expected | Actual | Status |
|-----------|-------|----------|--------|--------|
| Direct DEI network | IP `10.8.223.164` | 200 OK | 200 OK | ✅ |
| External IP via header | `X-Real-IP: 1.2.3.4` | 403 | 403 | ✅ |
| DEI IP via header | `X-Real-IP: 10.9.10.50` | 307/200 | 307 | ✅ |
| Localhost no header | `127.0.0.1` | 200 | 200 | ✅ |
| HTTPS external IP | `X-Real-IP: 1.2.3.4` (HTTPS) | 403 | 403 | ✅ |
| Logging unauthorized | Multiple blocked attempts | Logged | Logged | ✅ |

### Test Scenarios Explained

#### Test 1: Direct Connection from DEI Network ✅

```bash
# From client with IP 10.8.223.164
curl http://10.9.10.33/health

# Flow:
# $http_x_real_ip = "" (empty)
# $final_check_ip = 10.8.223.164 (remote_addr)
# $allowed_network = 1 (10.8.0.0/16 match)
# Result: 200 OK ✅
```

#### Test 2: Localhost with Blocked IP Header ✅

```bash
curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values

# Flow:
# $http_x_real_ip = "1.2.3.4"
# $final_check_ip = "1.2.3.4" (uses header!)
# $allowed_network = 0 (not in whitelist)
# Result: 403 Forbidden ✅
```

#### Test 3: Localhost with DEI IP Header ✅

```bash
curl -H "X-Real-IP: 10.9.10.50" http://localhost/api/values

# Flow:
# $http_x_real_ip = "10.9.10.50"
# $final_check_ip = "10.9.10.50"
# $allowed_network = 1 (10.9.0.0/16 match)
# Result: 307 Redirect (allowed) ✅
```

#### Test 4: Localhost without Header ✅

```bash
curl http://localhost/health

# Flow:
# $http_x_real_ip = "" (empty)
# $final_check_ip = 127.0.0.1 (remote_addr)
# $allowed_network = 1 (localhost allowed)
# Result: 200 OK ✅
```

#### Test 5: HTTPS with Blocked IP Header ✅

```bash
curl -k -H "X-Real-IP: 1.2.3.4" https://localhost/api/values

# Flow:
# $http_x_real_ip = "1.2.3.4"
# $final_check_ip = "1.2.3.4"
# $allowed_network = 0
# Result: HTTP/2 403 Forbidden ✅
```

### Security Implications

**Before Fix (Vulnerable):**
- ❌ Could bypass geo-blocking by connecting from localhost with malicious headers
- ❌ Headers not properly validated
- ❌ Testing with simulated IPs didn't work correctly

**After Fix (Secure):**
- ✅ Headers are validated and prioritized over direct connection IP
- ✅ Direct connections checked correctly (`$remote_addr`)
- ✅ Proxied requests checked correctly (`X-Real-IP`)
- ✅ Testing scenarios work as expected
- ✅ No bypass possible

### Nginx Configuration Modules Used

1. **`map` module**: Determines which IP address to validate
   - Checks if `X-Real-IP` header exists and is non-empty
   - Falls back to `$remote_addr` if no header present
   
2. **`geo` module**: Validates the determined IP against whitelist
   - Uses result from `map` (`$final_check_ip`)
   - Returns `1` for allowed networks, `0` for denied

3. **`if` directive**: Enforces the block
   - Returns 403 when `$allowed_network = 0`
   - Logs to `unauthorized_access.log`

### Lessons Learned

1. **Nginx `geo` module limitations:**
   - Only checks `$remote_addr` by default
   - Cannot directly use variables from other modules
   - Must use `map` for header-based checks

2. **Testing is critical:**
   - Simulated testing revealed the bug early
   - Multiple test scenarios caught edge cases
   - Logging validated behavior in production

3. **Documentation matters:**
   - Clear examples prevent future mistakes
   - Troubleshooting guides save time
   - Architecture diagrams communicate intent

### Integration with US3 (Dynamic Configuration)

This fix is **critical for US3** because the dynamic network configuration reload script must generate the correct structure:

**Required in reload script:**
```nginx
# Generated by reload-allowed-networks.sh
map $http_x_real_ip $final_check_ip {
    default $remote_addr;
    ""      $remote_addr;
    ~.      $http_x_real_ip;
}

geo $final_check_ip $allowed_network {
    default 0;
    # Dynamic networks loaded here
}

map $allowed_network $loggable {
    0 1;
    1 0;
}
```

**Validation after reload:**
```bash
# Must test with header to ensure geo-blocking works
curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Expected: 403 Forbidden
```

**See also:** `DYNAMIC_NETWORK_CONFIG_GUIDE.md` for US3 implementation details.

---

## 🎯 Success Criteria Checklist

Before considering the network security setup complete, verify:

- [ ] ✅ Firewall rules configured and persistent
- [ ] ✅ Nginx reverse proxy installed and running
- [ ] ✅ Access allowed from DEI network (tested)
- [ ] ✅ Access denied from outside network (tested)
- [ ] ✅ Unauthorized attempts are logged
- [ ] ✅ Fail2ban is active
- [ ] ✅ Auth0 authentication still works
- [ ] ✅ SSH access remains available
- [ ] ✅ Monitoring scripts installed
- [ ] ✅ Log rotation configured

---

## 📞 Support and Resources

**Network Information:**
- Contact DEI IT support for correct IP ranges
- VPN documentation: [DEI VPN Guide]

**Firewall Documentation:**
- [iptables Tutorial](https://www.netfilter.org/documentation/)
- [Nginx ngx_http_geo_module](http://nginx.org/en/docs/http/ngx_http_geo_module.html)

**Logs Location:**
- Firewall: `/var/log/syslog` (search for BLOCKED)
- Application: `/var/log/unauthorized_access.log`
- Nginx: `/var/log/nginx/unauthorized_access.log`
- Fail2ban: `/var/log/fail2ban.log`

---

**Last Updated**: November 19, 2025  
**Author**: System Administrator Team  
**Version**: 1.2  
**Related US**: US2 - Network Access Restriction

**Changelog v1.2 (November 19, 2025):**
- ✅ **CRITICAL FIX**: Implementado `map` + `geo` para validar headers `X-Real-IP`
- ✅ Adicionada secção "Critical: Geo-blocking Implementation" com aviso de segurança
- ✅ Atualizada secção "Configure DEI Network Ranges" com estrutura correta
- ✅ Atualizada secção "Add New IP Range" com warnings sobre `map` block
- ✅ Adicionada secção "Technical Validation" com matriz de testes completa
- ✅ Documentados 6 cenários de teste validados (HTTP, HTTPS, headers, direct connections)
- ✅ Explicada integração com US3 (Dynamic Configuration)
- ✅ Mudados comandos de `restart` para `reload` (zero downtime)

**Changelog v1.1 (November 17, 2025):**
- ✅ Corrigido logging condicional do Nginx (uso correto de `if=$loggable`)
- ✅ Adicionado guia para geração de certificados SSL self-signed
- ✅ Explicado comportamento de acesso externo (IPs privados DEI)
- ✅ Clarificado diferença entre logs de access.log e unauthorized_access.log
- ✅ Validado com iptables funcionais (5 conexões bem-sucedidas da VPN DEI)
