# 🚀 Deployment Guide - Automated Deployment to DEI VM

## 📋 Overview

This guide explains how to set up automated deployment of the Port Management System to a DEI VM using GitHub Actions. The deployment pipeline automatically builds, tests, and deploys the application whenever code is pushed to the main branch.

## ✅ Acceptance Criteria Compliance

This implementation fulfills all requirements of the User Story:

- ✅ **Automated Pipeline**: GitHub Actions workflow with full CI/CD
- ✅ **Automated Validation**: Integrated test plan execution with every deployment
- ✅ **Log Archiving**: Test results and deployment logs stored as artifacts (30-90 days retention)
- ✅ **Reproducible Environment**: Systemd service ensures consistent execution
- ✅ **Isolated Environment**: Dedicated VM with controlled access
- ✅ **Configurable Schedule**: Supports manual trigger, push-based, and scheduled (nightly) deployments

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        GitHub Actions                            │
│                                                                   │
│  1. Build .NET Project                                           │
│  2. Run Test Plan (dotnet test)                                  │
│  3. Archive Test Results                                         │
│  4. Publish Application                                          │
│  5. SCP to VM (via SSH key)                                      │
│  6. Restart systemd service                                      │
│  7. Archive Deployment Logs                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ SSH/SCP
                              ▼
                    ┌─────────────────┐
                    │   DEI VM        │
                    │  (uvm033)       │
                    │                 │
                    │  Debian 11      │
                    │  .NET 8 Runtime │
                    │  Systemd Service│
                    └─────────────────┘
```

---

## 🔧 Part 1: VM Setup (One-Time Configuration)

### Step 1: Transfer Files to VM

From your local machine, copy the setup files to the VM:

```bash
# Option A: Using SCP
scp deployment/setup-vm.sh deploy@10.9.10.33:/home/deploy/
scp deployment/portmanagement.service deploy@10.9.10.33:/home/deploy/

# Option B: Using Git (if VM has internet access)
ssh deploy@10.9.10.33
cd /home/deploy
git clone <your-repo-url>
cd <repo-name>/deployment
```

### Step 2: Run the Setup Script

SSH into your VM and execute the setup script:

```bash
ssh deploy@10.9.10.33

# Make script executable
chmod +x setup-vm.sh

# IMPORTANT: If sudo is not installed on the VM, switch to root user
su -
# (enter root password when prompted)

# Navigate to deploy user's home directory and run script as root
cd /home/deploy
./setup-vm.sh
```

**Note**: Some DEI VMs don't have `sudo` installed by default. If you get `sudo: command not found`, use the `su -` method above to switch to root.

The script will:
- ✅ Update system packages
- ✅ Install .NET 8 Runtime
- ✅ Create deployment directories (`/var/www/portmanagement`)
- ✅ Configure systemd service
- ✅ Setup SSH structure
- ✅ Configure firewall rules (if UFW is installed)

### Step 2.1: Configure Sudo Permissions for Deploy User (CRITICAL)

**⚠️ IMPORTANT**: The GitHub Actions workflow needs to run system commands as the `deploy` user. You MUST configure sudo permissions.

Still as root (or use `su -` to become root):

```bash
# Create sudoers file for deploy user
echo "deploy ALL=(ALL) NOPASSWD: /bin/systemctl restart portmanagement.service, /bin/systemctl status portmanagement.service, /bin/systemctl is-active portmanagement.service, /usr/bin/journalctl, /bin/cp, /bin/rm, /bin/mkdir, /bin/tar, /bin/chown, /bin/chmod" | tee /etc/sudoers.d/deploy

# Set correct permissions
chmod 440 /etc/sudoers.d/deploy

# Verify syntax
visudo -c
```

**For development/testing (less secure but simpler):**
```bash
# Give deploy full sudo without password
echo "deploy ALL=(ALL) NOPASSWD: ALL" | tee /etc/sudoers.d/deploy
chmod 440 /etc/sudoers.d/deploy
```

**Test sudo access:**
```bash
# Exit from root back to deploy user
exit

# Test sudo
sudo systemctl status portmanagement.service
```

If it works without asking for password, you're ready! ✅

---

### Step 3: Generate SSH Key for GitHub Actions

Still on the VM, generate a dedicated SSH key:

```bash
# Generate ED25519 key (more secure than RSA)
ssh-keygen -t ed25519 -f ~/.ssh/github_key -N ""

# Add public key to authorized_keys
cat ~/.ssh/github_key.pub >> ~/.ssh/authorized_keys

# Set correct permissions
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/github_key
chmod 644 ~/.ssh/github_key.pub
```

### Step 4: Copy Private Key Content

Display and copy the private key (you'll need this for GitHub):

```bash
cat ~/.ssh/github_key
```

⚠️ **IMPORTANT**: Keep this key secure! It will be stored in GitHub Secrets.

### Step 5: Test SSH Connection

Test the SSH connection with the new key:

```bash
ssh -i ~/.ssh/github_key deploy@localhost
```

If successful, you should connect without a password.

---

## 🔑 Part 2: GitHub Repository Setup

### Step 1: Add GitHub Secrets

Go to your GitHub repository:

**Settings → Secrets and variables → Actions → New repository secret**

Add the following secrets:

| Secret Name | Value | Description |
|-------------|-------|-------------|
| `VM_HOST` | `10.x.x.x` | IP address of your DEI VM |
| `VM_USER` | `deploy` | SSH username for deployment |
| `VM_KEY` | `<content of ~/.ssh/github_key>` | Private SSH key (entire content) |

**How to add VM_KEY:**

**🖥️ On Windows (PowerShell):**

```powershell
# Copy the private key content to clipboard
Get-Content github_key | Set-Clipboard
```

Then:
1. Click "New repository secret"
2. Name: `VM_KEY`
3. Value: Paste the clipboard content (Ctrl+V)
4. **Verify**: Content should start with `-----BEGIN OPENSSH PRIVATE KEY-----` and end with `-----END OPENSSH PRIVATE KEY-----`
5. Click "Add secret"

**⚠️ IMPORTANT**: The private key must be in correct format (see Troubleshooting section if you encounter "invalid format" errors).

### Step 2: Verify Workflow File

The workflow file should already be created at:
```
.github/workflows/deploy.yml
```

### Step 3: Enable Actions (if needed)

Go to **Settings → Actions → General** and ensure:
- ✅ "Allow all actions and reusable workflows" is selected
- ✅ Workflow permissions: "Read and write permissions"

---

## 🚀 Part 3: Testing the Deployment

### Option A: Manual Trigger (Recommended for First Test)

1. Go to **Actions** tab in GitHub
2. Select **"Automated Deployment to DEI VM"** workflow
3. Click **"Run workflow"** → Select branch `main` → **"Run workflow"**
4. Watch the deployment progress in real-time

### Option B: Push to Main Branch

```bash
# Make a small change and commit
git add .
git commit -m "test: trigger deployment"
git push origin main
```

The deployment will start automatically.

### Option C: Wait for Nightly Build

The workflow is scheduled to run every night at **02:00 UTC (03:00 Portuguese time)**.

---

## 📊 Part 4: Monitoring and Verification

### Check Deployment Status

**On GitHub:**
- Go to **Actions** tab
- Check the latest workflow run
- View logs for each step
- Download artifacts (test results, deployment logs)

**On the VM:**

```bash
# Check service status
systemctl status portmanagement.service

# View live logs
journalctl -u portmanagement.service -f

# Check last 50 log entries
journalctl -u portmanagement.service -n 50

# Verify application is listening
netstat -tlnp | grep 5000

# Test API endpoint
curl http://localhost:5000/api/values
```

### Check Application Logs

```bash
# View systemd logs
journalctl -u portmanagement.service --since "1 hour ago"

# View deployment info
cat /var/www/portmanagement/deployment-info.txt

# Check backups
ls -lh /var/www/portmanagement.backup.*
```

---

## 🗂️ Artifacts and Traceability

### Test Results
- **Location**: GitHub Actions → Workflow Run → Artifacts
- **Filename**: `test-results-<run-number>`
- **Contains**: `.trx` and `.xml` test result files
- **Retention**: 30 days

### Deployment Logs
- **Location**: GitHub Actions → Workflow Run → Artifacts
- **Filename**: `deployment-logs-<run-number>`
- **Contains**: Deployment timestamp, commit hash, build number
- **Retention**: 90 days

### Backups on VM
- **Location**: `/var/www/portmanagement.backup.*`
- **Format**: `portmanagement.backup.YYYYMMDD_HHMMSS`
- **Retention**: Last 3 backups (automatically cleaned)

---

## 🛠️ Troubleshooting

### Issue: "sudo: command not found" when running setup script

**Symptoms**: Setup script fails with `sudo: command not found`

**Solution**:
```bash
# Switch to root user
su -
# (enter root password)

# Navigate to deploy user directory
cd /home/deploy

# Run script as root
./setup-vm.sh
```

**Root cause**: Some DEI VMs don't have `sudo` installed by default. The script needs root privileges to install packages and configure system services.

---

### Issue: SSH Private Key "invalid format" on Windows

**Symptoms**: `Load key "github_key": invalid format` when testing SSH connection from Windows

**Root cause**: When copying the private key from the VM and pasting into a Windows text file, invisible whitespace characters or incorrect line endings can corrupt the key format.

**Solution**:

**Option 1 - Use PowerShell to copy (Recommended):**
```powershell
# On Windows, copy private key directly via SCP
scp deploy@10.9.10.33:~/.ssh/github_key ./github_key

# Set correct permissions
icacls github_key /inheritance:r
icacls github_key /grant:r "$($env:USERNAME):(R)"

# Test
ssh -i github_key deploy@10.9.10.33
```

**Option 2 - Manual copy with correct format:**
1. On VM: `cat ~/.ssh/github_key`
2. Copy the ENTIRE output (including `-----BEGIN` and `-----END` lines)
3. On Windows: Create new file `github_key` (no extension)
4. Paste content ensuring:
   - No extra spaces at end of lines
   - Each line of base64 data is on its own line
   - No blank lines between BEGIN and END
   - Save with UTF-8 encoding, LF line endings (not CRLF)
5. Apply permissions:
   ```powershell
   icacls github_key /inheritance:r
   icacls github_key /grant:r "$($env:USERNAME):(R)"
   ```

**Valid key format:**
```
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAA...
QyNTUxOQAAACAr8ZTXMuXsOfRh/EpOaNV3u6CpubP7syOXFQAEcyLptQAAAJDdN4...
...
-----END OPENSSH PRIVATE KEY-----
```

**⚠️ Common mistakes:**
- Extra spaces/tabs after base64 lines
- Windows CRLF line endings instead of LF
- Missing or incomplete BEGIN/END markers
- Copying the `.pub` file instead of private key

---

### Issue: "Bad permissions" or "UNPROTECTED PRIVATE KEY FILE"

**Symptoms**: SSH refuses to use the key due to permissions being too open

**Solution (Windows):**
```powershell
# Remove all inherited permissions and grant read-only to current user
icacls github_key /inheritance:r
icacls github_key /grant:r "$($env:USERNAME):(R)"
```

**Solution (Linux/Mac):**
```bash
chmod 600 github_key
```

---

### Issue: SSH Connection Failed

**Symptoms**: Workflow fails at "Copy files to VM" step

**Solution**:
```bash
# On VM, verify SSH is running
systemctl status ssh

# Check authorized_keys permissions
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh

# Test connection from local machine
ssh -i /path/to/private_key deploy@10.x.x.x
```

### Issue: Service Failed to Start

**Symptoms**: "Service failed to start" in deployment logs

**Solution**:
```bash
# Check service logs
journalctl -u portmanagement.service -n 100

# Verify .NET runtime is installed
dotnet --version

# Check DLL exists
ls -l /var/www/portmanagement/DDDNetCore.dll

# Try starting manually
cd /var/www/portmanagement
dotnet DDDNetCore.dll
```

### Issue: Tests Failing

**Symptoms**: Workflow fails at "Run automated tests" step

**Solution**:
- Check test logs in GitHub Actions
- Download test results artifact
- Fix failing tests locally before pushing

### Issue: Port Already in Use

**Symptoms**: Service starts but API not accessible

**Solution**:
```bash
# Check what's using port 5000
netstat -tlnp | grep 5000

# Kill conflicting process
kill -9 <PID>

# Restart service
systemctl restart portmanagement.service
```

---

## 🔄 Workflow Triggers

The deployment workflow runs on:

### 1. **Push to Main Branch**
```yaml
on:
  push:
    branches: ["main"]
```
Every push to main triggers deployment.

### 2. **Manual Trigger**
```yaml
on:
  workflow_dispatch:
```
Run manually from GitHub Actions UI.

### 3. **Scheduled (Nightly)**
```yaml
on:
  schedule:
    - cron: "0 2 * * *"   # 02:00 UTC daily
```

**To change the schedule:**
Edit `.github/workflows/deploy.yml` and modify the cron expression:
- `0 2 * * *` - Daily at 02:00 UTC
- `0 2 * * 1` - Weekly on Monday at 02:00 UTC
- `0 2 1 * *` - Monthly on the 1st at 02:00 UTC

---

## 📚 Useful Commands

### Service Management
```bash
# Start service
systemctl start portmanagement.service

# Stop service
systemctl stop portmanagement.service

# Restart service
systemctl restart portmanagement.service

# View status
systemctl status portmanagement.service

# Enable auto-start on boot
systemctl enable portmanagement.service

# Disable auto-start
systemctl disable portmanagement.service
```

### Log Management
```bash
# Follow live logs
journalctl -u portmanagement.service -f

# View logs from today
journalctl -u portmanagement.service --since today

# View last 100 lines
journalctl -u portmanagement.service -n 100

# View logs with priority (errors only)
journalctl -u portmanagement.service -p err
```

### Deployment Management
```bash
# List all backups
ls -lht /var/www/portmanagement.backup.*

# Restore from backup (example)
systemctl stop portmanagement.service
rm -rf /var/www/portmanagement
cp -r /var/www/portmanagement.backup.20250116_120000 /var/www/portmanagement
systemctl start portmanagement.service

# Clean old backups manually
rm -rf /var/www/portmanagement.backup.20250101_*
```

---

## 🎯 Success Criteria Checklist

Before considering the deployment setup complete, verify:

- [ ] ✅ Workflow runs automatically on push to main
- [ ] ✅ Tests execute and pass in the pipeline
- [ ] ✅ Application deploys successfully to VM
- [ ] ✅ Service restarts without errors
- [ ] ✅ API is accessible on port 5000
- [ ] ✅ Test results are archived as artifacts
- [ ] ✅ Deployment logs are archived as artifacts
- [ ] ✅ Backups are created automatically
- [ ] ✅ Service recovers after VM reboot
- [ ] ✅ Scheduled (nightly) deployment works

---

## 📞 Support

For issues or questions:
1. Check **Troubleshooting** section above
2. Review GitHub Actions workflow logs
3. Check VM logs: `journalctl -u portmanagement.service`
4. Consult team members or course instructors

---

## 📖 Related Documentation

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Systemd Service Documentation](https://www.freedesktop.org/software/systemd/man/systemd.service.html)
- [.NET Deployment Guide](https://learn.microsoft.com/en-us/dotnet/core/deploying/)

---

**Last Updated**: November 2025  
**Author**: System Administrator Team  
**Version**: 1.0
