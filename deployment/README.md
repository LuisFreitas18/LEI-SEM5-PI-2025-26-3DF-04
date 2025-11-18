# Deployment Files

This directory contains files and scripts for automated deployment of the Port Management System to the DEI VM.

## 📁 Files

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
```
