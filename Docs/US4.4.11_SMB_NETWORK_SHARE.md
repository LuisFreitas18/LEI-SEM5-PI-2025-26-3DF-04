# US 4.4.11 - SMB/CIFS Network Share Configuration

**Task:** As a System Administrator, I want to configure a shared network directory using SMB/CIFS or NFS, so that teams can easily exchange files efficiently and securely.

**Implementation Date:** December 30, 2025  
**Server IP:** 10.9.51.206  
**Team Group:** lgrupo2  
**Test User:** luser1  
**Shared Directory:** /srv/samba/partilha_equipa

---

## 📋 Table of Contents

1. [Acceptance Criteria Compliance](#acceptance-criteria-compliance)
2. [Server Configuration](#server-configuration)
3. [Client Connection Guide](#client-connection-guide)
4. [Security and Compliance](#security-and-compliance)
5. [Troubleshooting](#troubleshooting)

---

## ✅ Acceptance Criteria Compliance

| Criterion | Status | Implementation Details |
|-----------|--------|------------------------|
| **Appropriate permissions and access controls** | ✅ Compliant | • Directory permissions: `2770` (SetGID)<br>• Group ownership: `lgrupo2`<br>• Samba access: `valid users = @lgrupo2`<br>• File masks: `0660` / `0770` |
| **Connection instructions for Linux and Windows** | ✅ Compliant | • Windows: PowerShell mapping and GUI access<br>• Linux: GUI and terminal mount instructions |
| **Institutional data handling policies** | ✅ Compliant | • SetGID ensures group inheritance<br>• Restricted access to authorized team only<br>• No public access<br>• Firewall configured |

---

## 🖥️ Server Configuration

### 1. Directory Creation and Permissions

The shared directory was created with secure permissions ensuring collaborative work while maintaining data security:

```bash
# Create the shared directory
sudo mkdir -p /srv/samba/partilha_equipa

# Set group ownership to team group
sudo chown :lgrupo2 /srv/samba/partilha_equipa

# Set permissions with SetGID (2770)
sudo chmod 2770 /srv/samba/partilha_equipa
```

**Permission Breakdown:**
- `2770` = SetGID + rwxrwx---
- **SetGID bit (2)**: All files created inherit the `lgrupo2` group
- **Owner permissions (7)**: Read, Write, Execute
- **Group permissions (7)**: Read, Write, Execute
- **Others permissions (0)**: No access

### 2. Samba Configuration

Configuration added to `/etc/samba/smb.conf`:

```ini
[PartilhaEquipa]
   comment = Partilha do lgrupo2
   path = /srv/samba/partilha_equipa
   browseable = yes
   read only = no
   valid users = @lgrupo2
   force group = lgrupo2
   create mask = 0660
   directory mask = 0770
```

**Configuration Parameters:**
- `browseable = yes`: Share is visible on network
- `read only = no`: Full read/write access
- `valid users = @lgrupo2`: Only team members can access
- `force group = lgrupo2`: All files belong to team group
- `create mask = 0660`: New files get `-rw-rw----` permissions
- `directory mask = 0770`: New directories get `drwxrwx---` permissions

### 3. Network and Firewall Configuration

SMB ports opened on the server firewall:

```bash
# Enable Samba service in firewall
sudo firewall-cmd --permanent --add-service=samba

# Reload firewall configuration
sudo firewall-cmd --reload
```

**Ports Opened:**
- TCP 139 (NetBIOS Session Service)
- TCP 445 (SMB over TCP)
- UDP 137 (NetBIOS Name Service)
- UDP 138 (NetBIOS Datagram Service)

### 4. User Management

SMB password set for team user:

```bash
# Add Samba password for existing Linux user
sudo smbpasswd -a luser1
```

**Note:** The user must exist in the Linux system before adding SMB credentials.

---

## 📡 Client Connection Guide

### Windows Clients

#### Method 1: File Explorer (GUI)

1. Open **File Explorer**
2. In the address bar, type:
   ```
   \\10.9.51.206\PartilhaEquipa
   ```
3. Press **Enter**
4. When prompted, enter credentials:
   - **Username:** `luser1`
   - **Password:** [SMB password]

#### Method 2: Map Network Drive (PowerShell)

```powershell
# Map as drive Z: with persistent connection
New-PSDrive -Name "Z" -PSProvider FileSystem -Root "\\10.9.51.206\PartilhaEquipa" -Persist -Credential "luser1"
```

When prompted, enter the SMB password for `luser1`.

#### Method 3: Map Network Drive (GUI)

1. Open **File Explorer**
2. Click **This PC** → **Map network drive**
3. Select drive letter (e.g., **Z:**)
4. Enter folder: `\\10.9.51.206\PartilhaEquipa`
5. Check **Reconnect at sign-in**
6. Click **Finish**
7. Enter credentials when prompted

### Linux Clients

#### Method 1: File Manager (GUI)

1. Open your file manager (Nautilus, Dolphin, Thunar, etc.)
2. Use **Connect to Server** option
3. Enter server address:
   ```
   smb://10.9.51.206/PartilhaEquipa
   ```
4. Enter credentials:
   - **Username:** `luser1`
   - **Domain:** Leave empty or use workgroup name
   - **Password:** [SMB password]

#### Method 2: Terminal Mount

```bash
# Create mount point
sudo mkdir -p /mnt/partilha_equipa

# Mount the share
sudo mount -t cifs -o username=luser1 //10.9.51.206/PartilhaEquipa /mnt/partilha_equipa

# Or with credentials file (more secure)
sudo mount -t cifs -o credentials=/home/user/.smbcredentials //10.9.51.206/PartilhaEquipa /mnt/partilha_equipa
```

**Credentials file format** (`/home/user/.smbcredentials`):
```
username=luser1
password=your_password
```

**Permanent mount** (add to `/etc/fstab`):
```
//10.9.51.206/PartilhaEquipa /mnt/partilha_equipa cifs credentials=/home/user/.smbcredentials,uid=1000,gid=1000 0 0
```

---

## 🔒 Security and Compliance

### Access Control Implementation

1. **Group-Based Access:**
   - Only members of `lgrupo2` can access the share
   - Enforced at both filesystem and Samba level

2. **File Ownership Inheritance:**
   - SetGID bit ensures all files inherit `lgrupo2` group
   - Prevents ownership fragmentation

3. **Permission Masks:**
   - New files: `0660` (rw-rw----)
   - New directories: `0770` (rwxrwx---)
   - No world-readable permissions

4. **Network Security:**
   - Firewall configured to allow only SMB ports
   - No anonymous access
   - Password authentication required

### Institutional Policy Compliance

✅ **Data Segregation:** Access restricted to authorized team members only  
✅ **Collaborative Security:** All team members have equal access rights  
✅ **Audit Trail:** File ownership tracked through group inheritance  
✅ **Network Isolation:** Firewall rules enforce controlled access  
✅ **No Public Access:** `valid users` directive prevents unauthorized access

---

## 🔧 Troubleshooting

### Common Issues and Solutions

#### Cannot Connect from Windows

**Problem:** Access denied or connection timeout

**Solutions:**
```powershell
# Clear cached credentials
cmdkey /delete:10.9.51.206

# Test network connectivity
Test-NetConnection -ComputerName 10.9.51.206 -Port 445

# Verify SMB client is enabled
Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol
```

#### Cannot Connect from Linux

**Problem:** Mount error or permission denied

**Solutions:**
```bash
# Test connectivity
ping 10.9.51.206
nc -zv 10.9.51.206 445

# Install CIFS utilities (if needed)
sudo apt install cifs-utils  # Debian/Ubuntu
sudo yum install cifs-utils  # CentOS/RHEL

# Check mount with verbose output
sudo mount -t cifs -v -o username=luser1 //10.9.51.206/PartilhaEquipa /mnt/partilha_equipa
```

#### Permission Denied Inside Share

**Problem:** Cannot create or modify files

**Verification:**
```bash
# On server - verify group membership
groups luser1

# Verify directory permissions
ls -ld /srv/samba/partilha_equipa

# Check Samba logs
sudo tail -f /var/log/samba/log.smbd
```

#### Share Not Visible

**Problem:** Share doesn't appear in network browser

**Solutions:**
```bash
# Restart Samba services
sudo systemctl restart smb nmb

# Test configuration
testparm -s

# Verify share is listed
smbclient -L //10.9.51.206 -U luser1
```

---

## 📊 Verification Commands

### Server-Side Verification

```bash
# Check Samba service status
sudo systemctl status smb nmb

# Test configuration syntax
sudo testparm

# List active connections
sudo smbstatus

# Monitor Samba logs
sudo tail -f /var/log/samba/log.smbd

# Verify firewall rules
sudo firewall-cmd --list-services
```

### Client-Side Verification

**Windows:**
```powershell
# List mapped drives
Get-PSDrive -PSProvider FileSystem

# Test file creation
New-Item -Path "Z:\test.txt" -ItemType File
```

**Linux:**
```bash
# List mounted shares
mount | grep cifs

# Test file creation
touch /mnt/partilha_equipa/test.txt
```

---

## 📝 Summary

This implementation successfully provides a **secure, efficient, and policy-compliant** network file sharing solution using SMB/CIFS protocol. The configuration ensures:

- **Secure collaboration** within authorized team members
- **Easy access** from both Windows and Linux clients
- **Compliance** with institutional data handling policies
- **Scalability** for future team expansion

**Server:** 10.9.51.206  
**Share Path:** `\\10.9.51.206\PartilhaEquipa` (Windows) / `smb://10.9.51.206/PartilhaEquipa` (Linux)  
**Access:** Restricted to `lgrupo2` members

---

**Document Version:** 1.0  
**Last Updated:** December 30, 2025  
**Maintained by:** System Administration Team
