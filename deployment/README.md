# 🚀 Deployment Documentation - Port Management System

This directory contains all deployment files, scripts, and documentation for the Port Management System across multiple VMs.

---

## 📊 Architecture Overview

The system is deployed across **2 Virtual Machines**:

| VM | Services | Documentation |
|----|----------|---------------|
| **10.9.51.206** | Backend .NET, Frontend React, PostgreSQL | [DEPLOYMENT_VM.md](../DEPLOYMENT_VM.md) |
| **vs922.dei.isep.ipp.pt** | Prolog Server, OEM Backend, MongoDB | [vs922/](./vs922/) |

See [ARCHITECTURE_OVERVIEW.md](./ARCHITECTURE_OVERVIEW.md) for complete architecture details.

---

## 📁 Directory Structure

```
deployment/
├── README.md                           # This file
├── ARCHITECTURE_OVERVIEW.md            # Complete architecture documentation
├── ARCHITECTURE_DIAGRAMS.md            # Visual diagrams
│
├── vs922/                              # VM vs922 deployment
│   ├── README.md                       # vs922 overview
│   ├── DEPLOYMENT_GUIDE_VS922.md       # Complete deployment guide
│   ├── QUICK_START_VS922.md            # Quick start guide
│   ├── EXECUTIVE_SUMMARY.md            # Executive summary
│   ├── DEPLOYMENT_CHECKLIST.md         # Step-by-step checklist
│   ├── QUICK_COMMANDS.md               # Quick reference commands
│   ├── deploy-to-vs922.ps1             # Automated deployment script
│   ├── setup-vm-vs922.sh               # VM setup script
│   ├── setup-prolog-service.sh         # Prolog service setup
│   ├── setup-oem-service.sh            # OEM service setup
│   └── setup-nginx-proxies.sh          # Nginx configuration
│
├── portmanagement.service              # Systemd service (.NET)
├── setup-vm.sh                         # VM 10.9.51.206 setup
├── configure-network-security.sh       # Network security (US2)
├── nginx-portmanagement.conf           # Nginx config with IP whitelist
├── allowed-networks.conf               # Dynamic IP whitelist (US3)
├── reload-allowed-networks.sh          # Reload network config (US3)
├── show-allowed-networks.sh            # Show active whitelist (US3)
└── setup-dynamic-network-config.sh     # Setup US3 infrastructure
```

---

## 🚀 Quick Start

### Deploy to VM vs922 (Prolog + OEM Backend)

```powershell
cd deployment\vs922
.\deploy-to-vs922.ps1
```

See [vs922/README.md](./vs922/README.md) for details.

### Deploy to VM 10.9.51.206 (Backend .NET + Frontend)

See [../DEPLOYMENT_VM.md](../DEPLOYMENT_VM.md)

---

## 📚 Documentation Index

### Main Documentation
- [ARCHITECTURE_OVERVIEW.md](./ARCHITECTURE_OVERVIEW.md) - Complete system architecture
- [ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md) - Visual diagrams

### VM vs922 (Prolog + OEM)
- [vs922/EXECUTIVE_SUMMARY.md](./vs922/EXECUTIVE_SUMMARY.md) - Quick overview
- [vs922/DEPLOYMENT_GUIDE_VS922.md](./vs922/DEPLOYMENT_GUIDE_VS922.md) - Complete guide
- [vs922/QUICK_START_VS922.md](./vs922/QUICK_START_VS922.md) - Quick start
- [vs922/DEPLOYMENT_CHECKLIST.md](./vs922/DEPLOYMENT_CHECKLIST.md) - Checklist
- [vs922/QUICK_COMMANDS.md](./vs922/QUICK_COMMANDS.md) - Command reference

### VM 10.9.51.206 (Backend + Frontend)
- [../DEPLOYMENT_VM.md](../DEPLOYMENT_VM.md) - Complete deployment guide
- [../DEPLOYMENT_ARCHITECTURE.md](../DEPLOYMENT_ARCHITECTURE.md) - Architecture details

---

## 🎯 Compliance with Evaluation Criteria

> **Criterion:** "All server applications run on external machines (e.g. cloud, VM). Client applications run without the need for an IDE and are obtained from a server."

### ✅ Compliance Status

| Requirement | Status | Evidence |
|-------------|--------|----------|
| All servers on external VMs | ✅ | 4 services across 2 VMs |
| Client without IDE | ✅ | Browser-only access |
| Client from server | ✅ | http://10.9.51.206:3000 |

### Services Distribution

**VM 10.9.51.206:**
- ✅ Backend .NET Core (port 5000)
- ✅ Frontend React SPA (port 3000)
- ✅ PostgreSQL Database

**VM vs922.dei.isep.ipp.pt:**
- ✅ Prolog Server (port 8080)
- ✅ OEM Backend (port 5100)
- ✅ MongoDB Database

**Client:**
- ✅ Web application accessed via http://10.9.51.206:3000
- ✅ No local installation required
- ✅ No IDE needed

---

## 📁 Legacy Files (VM 10.9.51.206)

### `portmanagement.service`
Systemd service file for managing the .NET application on the VM.
- **Location on VM**: `/etc/systemd/system/portmanagement.service`
- **Purpose**: Ensures the application runs as a system service with automatic restart capabilities

### `setup-vm.sh`
Bash script to prepare a fresh Debian VM for automated deployments.
- **Run once**: During initial VM setup
- **Purpose**: Installs .NET Runtime, configures directories, sets up systemd service

### `configure-network-security.sh`
Bash script to configure network security (US2: DEI Network Access Restriction).
- **Run once**: After initial setup
- **Purpose**: Configures iptables firewall, Nginx reverse proxy, fail2ban, and logging for unauthorized access

### `nginx-portmanagement.conf`
Nginx reverse proxy configuration with IP whitelisting.
- **Location on VM**: `/etc/nginx/sites-available/portmanagement`
- **Purpose**: Restrict access to DEI network ranges only, log unauthorized attempts

### `allowed-networks.conf`
Plain text configuration file for dynamic IP whitelist (US3).
- **Location on VM**: `/etc/portmanagement/allowed-networks.conf`
- **Purpose**: Centralized, editable list of allowed networks without requiring code changes

### `reload-allowed-networks.sh`
Script to validate and reload network configuration without system restart (US3).
- **Location on VM**: `/usr/local/bin/reload-allowed-networks.sh`
- **Purpose**: Validates network entries, updates Nginx configuration, zero downtime reload

### `show-allowed-networks.sh`
Utility to display currently active network whitelist (US3).
- **Location on VM**: `/usr/local/bin/show-allowed-networks.sh`
- **Purpose**: Shows networks from both config file and active Nginx configuration

### `setup-dynamic-network-config.sh`
One-time setup script for US3 dynamic network configuration infrastructure.
- **Run once**: After US2 network security setup
- **Purpose**: Creates directories, installs scripts, sets up log rotation and periodic validation

## 🚀 Quick Start

### On your VM (uvm033):

```bash
# 1. Copy files to VM
scp setup-vm.sh deploy@10.x.x.x:/home/deploy/
scp portmanagement.service deploy@10.x.x.x:/home/deploy/

# 2. SSH into VM
ssh deploy@10.x.x.x

# 3. Run setup script with sudo
chmod +x setup-vm.sh
sudo ./setup-vm.sh

# 4. Generate SSH key for GitHub Actions (as deploy user)
ssh-keygen -t ed25519 -f ~/.ssh/github_key -N ""
cat ~/.ssh/github_key.pub >> ~/.ssh/authorized_keys

# 5. Display private key (copy to GitHub Secrets)
cat ~/.ssh/github_key
```

## 📖 Full Documentation

- [DEPLOYMENT_GUIDE.md](../Docs/DEPLOYMENT_GUIDE.md) - US1: Automated deployment setup
- [NETWORK_SECURITY_GUIDE.md](../Docs/NETWORK_SECURITY_GUIDE.md) - US2: Network access restriction
- [DYNAMIC_NETWORK_CONFIG_GUIDE.md](../Docs/DYNAMIC_NETWORK_CONFIG_GUIDE.md) - US3: Configurable network whitelist

## 🔄 Workflow

The deployment process is automated via GitHub Actions:
- **Workflow file**: `.github/workflows/deploy.yml`
- **Triggers**: Push to main, manual, or scheduled (nightly)
- **Process**: Build → Test → Deploy → Restart Service

## 🛠️ Service Management

```bash
# Check status
systemctl status portmanagement.service

# View logs
journalctl -u portmanagement.service -f

# Restart
systemctl restart portmanagement.service

# Reload network configuration (US3)
sudo reload-allowed-networks.sh

# Show active networks (US3)
sudo show-allowed-networks.sh
```
