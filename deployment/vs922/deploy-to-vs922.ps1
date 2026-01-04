# ============================================================================
# Deploy Script for VM vs922.dei.isep.ipp.pt (Windows PowerShell)
# ============================================================================
# This script automates the deployment of Prolog Server and OEM Backend
# to the VM vs922.dei.isep.ipp.pt
# ============================================================================

$ErrorActionPreference = "Stop"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Deployment to VM vs922.dei.isep.ipp.pt" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$VM_HOST = "vs922.dei.isep.ipp.pt"
$VM_PORT = 22
$VM_USER = "root"
$SSH_KEY = "$PSScriptRoot\vs922_rsa_key"
$PROJECT_ROOT = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

# SSH/SCP options to accept host key automatically
$SSH_OPTS = "-o StrictHostKeyChecking=no -o UserKnownHostsFile=nul"

# ============================================================================
# 1. Verify SSH Key Exists
# ============================================================================
Write-Host "[1/6] Verifying SSH key..." -ForegroundColor Yellow
if (-not (Test-Path $SSH_KEY)) {
    Write-Host "ERROR: SSH key not found at $SSH_KEY" -ForegroundColor Red
    Write-Host "Creating SSH key file..." -ForegroundColor Yellow
    
    $keyContent = @"
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleAAAAKC12+Autdvg
LgAAAAtzc2gtZWQyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleA
AAAEBJmJ9sXC/VZF3Ef9B/jTOa7Di/dqKiu59m5JUz7oEUGgbtP2IcODnENrPRRPC4ZJg0
DT68L0+tJYlBdMynfGV4AAAAGnJvb3RAdnM5MjIuZGVpLmlzZXAuaXBwLnB0AQID
-----END OPENSSH PRIVATE KEY-----
"@
    
    Set-Content -Path $SSH_KEY -Value $keyContent -NoNewline
    Write-Host "SSH key created at $SSH_KEY" -ForegroundColor Green
}

# Fix SSH key permissions (Windows)
Write-Host "Fixing SSH key permissions..." -ForegroundColor Gray
$acl = Get-Acl $SSH_KEY
$acl.SetAccessRuleProtection($true, $false)
$acl.Access | ForEach-Object { $acl.RemoveAccessRule($_) } | Out-Null
$rule = New-Object System.Security.AccessControl.FileSystemAccessRule($env:USERNAME, "FullControl", "Allow")
$acl.AddAccessRule($rule)
Set-Acl $SSH_KEY $acl

# ============================================================================
# 2. Transfer Setup Scripts to VM
# ============================================================================
Write-Host "[2/6] Transferring setup scripts to VM..." -ForegroundColor Yellow
$setupScripts = @(
    "setup-vm-vs922.sh",
    "setup-prolog-service.sh",
    "setup-oem-service.sh",
    "setup-nginx-proxies.sh"
)

foreach ($script in $setupScripts) {
    $scriptPath = Join-Path $PSScriptRoot $script
    if (Test-Path $scriptPath) {
        Write-Host "  Uploading $script..." -ForegroundColor Gray
        scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -P $VM_PORT $scriptPath "${VM_USER}@${VM_HOST}:/tmp/"
    } else {
        Write-Host "  WARNING: $script not found, skipping..." -ForegroundColor Yellow
    }
}

# ============================================================================
# 3. Run VM Setup Script
# ============================================================================
Write-Host "[3/6] Running VM setup script..." -ForegroundColor Yellow
ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "chmod +x /tmp/setup-vm-vs922.sh && /tmp/setup-vm-vs922.sh"

# ============================================================================
# 4. Transfer Prolog Server Files
# ============================================================================
Write-Host "[4/6] Transferring Prolog Server files..." -ForegroundColor Yellow
$prologPath = Join-Path $PROJECT_ROOT "PlanningScheduling\prolog"
if (Test-Path $prologPath) {
    Write-Host "  Source: $prologPath" -ForegroundColor Gray
    Write-Host "  Destination: ${VM_USER}@${VM_HOST}:/opt/prolog-server/" -ForegroundColor Gray
    
    # Create directory on VM
    ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "mkdir -p /opt/prolog-server"
    
    # Transfer files
    scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -P $VM_PORT -r "$prologPath\*" "${VM_USER}@${VM_HOST}:/opt/prolog-server/"
    
    # Setup service
    ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "chmod +x /tmp/setup-prolog-service.sh && /tmp/setup-prolog-service.sh"
} else {
    Write-Host "  ERROR: Prolog directory not found at $prologPath" -ForegroundColor Red
}

# ============================================================================
# 5. Transfer OEM Backend Files
# ============================================================================
Write-Host "[5/6] Transferring OEM Backend files..." -ForegroundColor Yellow
$oemPath = Join-Path $PROJECT_ROOT "OEM_module_backend"
if (Test-Path $oemPath) {
    Write-Host "  Source: $oemPath" -ForegroundColor Gray
    Write-Host "  Destination: ${VM_USER}@${VM_HOST}:/opt/oem-backend/" -ForegroundColor Gray
    
    # Create directory on VM
    ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "mkdir -p /opt/oem-backend"
    
    # Transfer files (excluding node_modules)
    Get-ChildItem -Path $oemPath -Exclude "node_modules" | ForEach-Object {
        $itemPath = $_.FullName
        $relativePath = $_.Name
        
        if ($_.PSIsContainer) {
            if ($_.Name -ne "node_modules") {
                scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -P $VM_PORT -r $itemPath "${VM_USER}@${VM_HOST}:/opt/oem-backend/"
            }
        } else {
            scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -P $VM_PORT $itemPath "${VM_USER}@${VM_HOST}:/opt/oem-backend/"
        }
    }
    
    # Setup service
    ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "chmod +x /tmp/setup-oem-service.sh && /tmp/setup-oem-service.sh"
} else {
    Write-Host "  ERROR: OEM Backend directory not found at $oemPath" -ForegroundColor Red
}

# ============================================================================
# 6. Configure Nginx Proxies
# ============================================================================
Write-Host "[6/6] Configuring Nginx proxies..." -ForegroundColor Yellow
ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "chmod +x /tmp/setup-nginx-proxies.sh && /tmp/setup-nginx-proxies.sh"

# ============================================================================
# Final Status Check
# ============================================================================
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Checking service status..." -ForegroundColor Yellow
ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=nul -i $SSH_KEY -p $VM_PORT "${VM_USER}@${VM_HOST}" "systemctl status prolog-server --no-pager && echo '' && systemctl status oem-backend --no-pager"

Write-Host ""
Write-Host "Services deployed to VM vs922:" -ForegroundColor Cyan
Write-Host "  Prolog Server:  http://vs922.dei.isep.ipp.pt:8080" -ForegroundColor Yellow
Write-Host "  OEM Backend:    http://vs922.dei.isep.ipp.pt:5100" -ForegroundColor Yellow
Write-Host ""
Write-Host "To view logs:" -ForegroundColor Cyan
Write-Host "  ssh -i $SSH_KEY root@vs922.dei.isep.ipp.pt" -ForegroundColor Gray
Write-Host "  sudo journalctl -u prolog-server -f" -ForegroundColor Gray
Write-Host "  sudo journalctl -u oem-backend -f" -ForegroundColor Gray
Write-Host ""
