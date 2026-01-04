# Quick Start - Deployment to VM vs922

## 🚀 Automated Deployment (Recommended)

### From Windows PowerShell:
```powershell
cd deployment\vs922
.\deploy-to-vs922.ps1
```

This script will:
1. ✅ Transfer setup scripts to VM
2. ✅ Install dependencies (SWI-Prolog, Node.js, MongoDB)
3. ✅ Transfer Prolog Server files
4. ✅ Transfer OEM Backend files
5. ✅ Configure systemd services
6. ✅ Configure Nginx proxies

## 📋 Manual Deployment Steps

### 1. Save SSH Key
```powershell
# Create the SSH key file
$keyContent = @"
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleAAAAKC12+Autdvg
LgAAAAtzc2gtZWQyNTUxOQAAACAG7T9iHDg5xDaz0UTwuGSYNA0+vC9PrSWJQXTMp3xleA
AAAEBJmJ9sXC/VZF3Ef9B/jTOa7Di/dqKiu59m5JUz7oEUGgbtP2IcODnENrPRRPC4ZJg0
DT68L0+tJYlBdMynfGV4AAAAGnJvb3RAdnM5MjIuZGVpLmlzZXAuaXBwLnB0AQID
-----END OPENSSH PRIVATE KEY-----
"@

Set-Content -Path ".\deployment\vs922\vs922_rsa_key" -Value $keyContent -NoNewline
```

### 2. Connect to VM
```powershell
ssh -i .\deployment\vs922\vs922_rsa_key root@vs922.dei.isep.ipp.pt
```

### 3. Upload Setup Scripts
```powershell
scp -i .\deployment\vs922\vs922_rsa_key .\deployment\vs922\*.sh root@vs922.dei.isep.ipp.pt:/tmp/
```

### 4. Run Setup on VM
```bash
# On the VM
cd /tmp
chmod +x *.sh

# Install dependencies
./setup-vm-vs922.sh

# Upload Prolog files from Windows
# (Exit SSH and run from Windows PowerShell)
```

### 5. Upload Application Files
```powershell
# Upload Prolog Server
scp -i .\deployment\vs922\vs922_rsa_key -r .\PlanningScheduling\prolog\* root@vs922.dei.isep.ipp.pt:/opt/prolog-server/

# Upload OEM Backend
scp -i .\deployment\vs922\vs922_rsa_key -r .\OEM_module_backend\* root@vs922.dei.isep.ipp.pt:/opt/oem-backend/
```

### 6. Configure Services on VM
```bash
# Back on the VM
cd /tmp

# Setup Prolog Server
./setup-prolog-service.sh

# Setup OEM Backend
./setup-oem-service.sh

# Setup Nginx
./setup-nginx-proxies.sh
```

## ✅ Verify Deployment

```bash
# Check service status
systemctl status prolog-server
systemctl status oem-backend

# View logs
journalctl -u prolog-server -f
journalctl -u oem-backend -f

# Test endpoints
curl http://localhost:8080/health
curl http://localhost:5100/
```

## 🔧 Update .env Configuration

Edit `/opt/oem-backend/.env`:
```env
PORT=5100
MDR_API_BASE_URL=http://10.9.51.206:5000
PLANNING_API_BASE_URL=http://localhost:8080
INTERNAL_API_KEY=PMGMT-INT-2025-7f8a9b2c4d6e1a3f5b9c8d7e6a4b2c1d
DISABLE_AUTH=false
```

Then restart the service:
```bash
systemctl restart oem-backend
```

## 📊 Service URLs

| Service | URL |
|---------|-----|
| Prolog Server | http://vs922.dei.isep.ipp.pt:8080 |
| OEM Backend | http://vs922.dei.isep.ipp.pt:5100 |
| Backend .NET | http://10.9.51.206:5000 |
| Frontend React | http://10.9.51.206:3000 |

## 🆘 Troubleshooting

### Service won't start
```bash
# Check logs
journalctl -u prolog-server -n 100
journalctl -u oem-backend -n 100

# Test manually
cd /opt/prolog-server
swipl -g "start_server(8080)" http_server.pl

cd /opt/oem-backend
npx tsx src/server.ts
```

### Can't connect to MongoDB
```bash
# Install MongoDB
sudo apt-get install -y mongodb
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Firewall blocking connections
```bash
# Check firewall
sudo ufw status

# Allow ports
sudo ufw allow 8080/tcp
sudo ufw allow 5100/tcp
```

## 📚 Full Documentation

See [DEPLOYMENT_GUIDE_VS922.md](./DEPLOYMENT_GUIDE_VS922.md) for complete documentation.
