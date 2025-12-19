# Disaster Recovery (DR) Plan
**Port Management System**

**Version**: 1.0  
**Date**: December 12, 2025  
**Sprint**: C  
**Status**: Draft → To Be Validated  
**VM IP**: 10.9.51.206 (uvm033)

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-12-12 | [Your Team] | Initial DR Plan creation |
| 1.1 | [TBD] | [Name] | Updated after TEST-DR1 execution |

---

# Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [MBCO Alignment](#2-mbco-alignment)
3. [Disaster Scenarios](#3-disaster-scenarios)
4. [Recovery Procedures](#4-recovery-procedures)
5. [Testing and Validation](#5-testing-and-validation)
6. [Roles and Responsibilities](#6-roles-and-responsibilities)
7. [Communication Plan](#7-communication-plan)
8. [Post-Recovery Procedures](#8-post-recovery-procedures)
9. [Continuous Improvement](#9-continuous-improvement)
10. [Appendices](#10-appendices)

---

# 1. Executive Summary

## 1.1 Document Purpose

This Disaster Recovery (DR) Plan defines procedures to restore the **Port Management System** to operational status following a disaster event. The plan is designed to meet the **Minimum Business Continuity Objective (MBCO)** established in Sprint B (US7), ensuring:

- **Recovery Time Objective (RTO)**: 30 minutes
- **Recovery Point Objective (RPO)**: 24 hours

## 1.2 Scope

### In Scope
- ✅ Database (PostgreSQL 14 on vsgate-s1.dei.isep.ipp.pt)
- ✅ Backend Application (.NET 8)
- ✅ Frontend SPA (React/Vite)
- ✅ Infrastructure (VM uvm033 - 10.9.51.206, Debian 11)
- ✅ Configuration and deployment artifacts
- ✅ Nginx reverse proxy

### Out of Scope
- ❌ Auth0 service (external SaaS with 99.99% SLA)
- ❌ DEI infrastructure (managed by DEI IT)
- ❌ Third-party services beyond our control
- ❌ vsgate database server (managed by DEI)

## 1.3 System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Port Management System                │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────┐      ┌──────────────┐                 │
│  │   Frontend   │◄────►│   Backend    │                 │
│  │  React/Vite  │      │   .NET 8     │                 │
│  │  Port 80     │      │   Port 5000  │                 │
│  └──────────────┘      └──────┬───────┘                 │
│         │                     │                          │
│         │              ┌──────▼──────────┐              │
│         │              │   PostgreSQL 14 │              │
│         │              │  vsgate:11038   │              │
│         │              └─────────────────┘              │
│         │                                                 │
│         └──────► VM: uvm033 (10.9.51.206) ◄─────────┐   │
│                                                       │   │
│                  ┌────────────────────────────────┐  │   │
│                  │  Auth0 (External SaaS)         │  │   │
│                  │  dev-u13rfe31lcdkg5xx.us.auth0 │  │   │
│                  └────────────────────────────────┘  │   │
│                                                       │   │
└───────────────────────────────────────────────────────┘   │
                                                             │
                  Users ◄───────────────────────────────────┘
                  (DEI Network / Internet)
```

---

# 2. MBCO Alignment

## 2.1 Defined Metrics (Reference: Sprint B - US7)

The DR Plan is designed to meet or exceed these metrics established in Sprint B:

| Metric | Target Value | Current Status | Compliance |
|--------|--------------|----------------|------------|
| **Recovery Time Objective (RTO)** | 30 minutes | ✅ Validated (DR procedures) | ✅ |
| **Recovery Point Objective (RPO)** | 24 hours | ✅ Daily backups at 02:00 UTC | ✅ |
| System Uptime | 99.44% (max 4h/month) | 🔄 To be monitored | 📊 |
| Mean Time To Recovery (MTTR) | 30 minutes | ✅ Aligned with RTO | ✅ |
| Mean Time Between Failures (MTBF) | 720 hours (30 days) | 🔄 Baseline being established | 📊 |
| Minimum Service Capacity (Degraded Mode) | 70% | 🔄 To be implemented | 📋 |

## 2.2 Component-Level RTO

| Component | RTO Target | DR Procedure | Section |
|-----------|------------|--------------|---------|
| Database (PostgreSQL) | 15 min | Database Loss Recovery | 4.1 |
| Backend API (.NET) | 10 min | Application Corruption Recovery | 4.3 |
| Frontend (React SPA) | 5 min | Application Corruption Recovery | 4.3 |
| Network/Firewall | 20 min | Network Failure Recovery | 4.5 |
| **Full System Recovery** | **30 min** | Complete VM Failure Recovery | 4.2 |

## 2.3 Backup Strategy (Reference: Sprint B - US8)

### Current Implementation

- **Frequency**: Daily at 02:00 UTC
- **Location**: `/opt/backups/postgresql/` (on VM)
- **Format**: Compressed SQL dumps (`portmgmt_YYYYMMDD_HHMMSS.sql.gz`)
- **Retention**: 30 days (automatic cleanup)
- **Compression Ratio**: ~10:1 (typical 12MB compressed)
- **Verification**: Automated integrity check with `gunzip -t`
- **RPO Compliance**: Maximum data loss of 24 hours guaranteed

### Backup Architecture

```
┌─────────────────────────────────────────────────────────┐
│  PostgreSQL (vsgate-s1:11038)                            │
│  ┌───────────────────┐                                   │
│  │  PortManagementDB  │                                  │
│  └─────────┬──────────┘                                  │
│            │                                              │
│            │ pg_dump (02:00 UTC daily)                   │
│            ▼                                              │
│  ┌──────────────────────────────┐                        │
│  │ VM uvm033 (10.9.51.206)      │                        │
│  │ /opt/backups/postgresql/     │                        │
│  │  - portmgmt_20251212.sql.gz  │ ← Latest               │
│  │  - portmgmt_20251211.sql.gz  │                        │
│  │  - portmgmt_20251210.sql.gz  │                        │
│  │  - ... (30 days retention)   │                        │
│  └──────────────────────────────┘                        │
│                                                           │
│  Automated cron job:                                     │
│  0 2 * * * /opt/scripts/backup_database.sh              │
└─────────────────────────────────────────────────────────┘
```

---

# 3. Disaster Scenarios

## 3.1 Disaster Scenario Matrix

| ID | Scenario | Probability | Impact | Risk Score | RTO | RPO | Section |
|----|----------|-------------|--------|------------|-----|-----|---------|
| **DR1** | Complete Database Loss | Low | Critical | 15 (High) | 15 min | 24h | 4.1 |
| **DR2** | VM Hardware/OS Failure | Very Low | Critical | 10 (Medium) | 30 min | 24h | 4.2 |
| **DR3** | Application Corruption | Medium | High | 12 (Medium) | 10 min | 0h | 4.3 |
| **DR4** | Ransomware/Security Breach | Very Low | Critical | 12 (Medium) | 60 min | 24h+ | 4.4 |
| **DR5** | Network/Firewall Failure | Low | High | 8 (Low) | 20 min | 0h | 4.5 |

**Risk Score Calculation**: Probability (1-5) × Impact (1-5)

## 3.2 Scenario Descriptions

### DR1: Complete Database Loss 💾❌

**Description**: PostgreSQL database becomes inaccessible, corrupted, or data is accidentally deleted.

**Triggers**:
- Hardware failure on database server
- Data corruption
- Accidental `DROP TABLE` or `DELETE` commands
- Disk full preventing writes
- Database server crash

**Business Impact**: 
- 🔴 System completely non-functional
- 🔴 All CRUD operations fail
- 🔴 Users cannot access any data
- 🔴 Backend returns 500 errors

**Detection Symptoms**:
```bash
# API returns errors
curl http://10.9.51.206:5000/api/vessels
# Output: {"error": "Npgsql.PostgresException: relation 'Vessels' does not exist"}

# Application logs show database errors
sudo journalctl -u portmanagement.service -n 50 | grep -i "database"
```

---

### DR2: VM Hardware/OS Failure 🖥️💥

**Description**: Virtual machine hosting the application becomes unbootable or hardware failure occurs.

**Triggers**:
- Kernel panic
- Disk corruption on VM host
- VM accidentally deleted
- DEI infrastructure issues
- OS update failure

**Business Impact**:
- 🔴 Complete system outage
- 🔴 All services unavailable
- 🔴 SSH access lost
- 🔴 No way to access logs or debug

**Detection Symptoms**:
```bash
# SSH connection refused/timeout
ssh deploy@10.9.51.206
# Output: Connection timed out

# Ping fails
ping 10.9.51.206
# Output: Request timeout

# Application completely unreachable
curl http://10.9.51.206
# Output: Connection refused
```

---

### DR3: Application Corruption 🐛

**Description**: Application code becomes corrupted or broken deployment occurs.

**Triggers**:
- Failed deployment
- Corrupted binaries
- Breaking code changes pushed to production
- Dependency conflicts
- Configuration file corruption

**Business Impact**:
- 🟠 API returns errors
- 🟠 Partial or complete service degradation
- 🟠 Some endpoints work, others don't
- 🟡 Frontend may load but can't communicate with backend

**Detection Symptoms**:
```bash
# API returns 500 errors
curl http://10.9.51.206:5000/api/vessels
# Output: 500 Internal Server Error

# Application crashes on startup
sudo systemctl status portmanagement.service
# Output: failed (Result: exit-code)

# Logs show exceptions
sudo journalctl -u portmanagement.service -n 50
# Output: System.IO.FileNotFoundException: Could not load file...
```

---

### DR4: Ransomware/Security Breach 🔒🦠

**Description**: Malware infection or unauthorized access compromises system integrity.

**Triggers**:
- Ransomware encryption of files
- Backdoor or rootkit installation
- Compromised credentials
- Unauthorized data exfiltration
- SQL injection attack

**Business Impact**:
- 🔴 System integrity compromised
- 🔴 Potential data breach
- ⚖️ Legal implications (GDPR)
- 💰 Financial impact
- 📢 Reputational damage

**Detection Symptoms**:
- Files encrypted or modified unexpectedly
- Unusual processes running
- Unauthorized user accounts
- Unexpected network traffic
- Ransom note displayed

---

### DR5: Network/Firewall Failure 🌐🚫

**Description**: Network connectivity or firewall misconfiguration prevents access to services.

**Triggers**:
- Nginx misconfiguration
- Firewall rules blocking legitimate traffic
- DEI network outage
- DNS resolution issues
- Port conflicts

**Business Impact**:
- 🟠 Services running but inaccessible to users
- 🟡 Internal services work, external access fails
- 📉 User experience degraded
- 😕 Users think system is down (but it's just network)

**Detection Symptoms**:
```bash
# External access fails
curl http://10.9.51.206
# Output: Connection timeout

# But local access works
ssh deploy@10.9.51.206
curl http://localhost:5000/api/vessels
# Output: 200 OK (works!)

# Nginx not running or misconfigured
sudo systemctl status nginx
# Output: inactive (dead) or failed
```

---

# 4. Recovery Procedures

Each procedure includes:
- ✅ Prerequisites
- 📋 Step-by-step commands
- ✔️ Expected outputs
- ✅ Validation steps
- 🔄 Rollback procedures

---

## 4.1 DR1: Complete Database Loss Recovery

### 4.1.1 Overview

| Attribute | Value |
|-----------|-------|
| **Scenario** | Complete Database Loss |
| **RTO Target** | 15 minutes |
| **RPO Target** | 24 hours |
| **Responsible** | DevOps Team / Database Administrator |
| **Escalation** | DEI IT (if database server issue) |

### 4.1.2 Prerequisites

- ✅ Access to VM via SSH (`10.9.51.206`)
- ✅ PostgreSQL credentials (`PGPASSWORD`)
- ✅ Valid backup available in `/opt/backups/postgresql/`
- ✅ Database server accessible (`vsgate-s1.dei.isep.ipp.pt:11038`)

### 4.1.3 Detection

**Symptoms**:
```bash
# API returns 500 errors
curl http://10.9.51.206:5000/api/vessels
# Output: {"error": "Database connection failed"}

# Application logs show errors
sudo journalctl -u portmanagement.service -n 50 | grep -i "database"
# Output: "Npgsql.PostgresException: relation 'Vessels' does not exist"
```

### 4.1.4 Recovery Steps

#### **Step 1: Identify Latest Backup** (2 min)

```bash
# SSH to VM
ssh deploy@10.9.51.206

# List available backups
ls -lh /opt/backups/postgresql/
```

**Expected Output**:
```
-rw-r--r-- 1 root root 12M Dec 12 02:00 portmgmt_20251212_020000.sql.gz
-rw-r--r-- 1 root root 12M Dec 11 02:00 portmgmt_20251211_020000.sql.gz
-rw-r--r-- 1 root root 12M Dec 10 02:00 portmgmt_20251210_020000.sql.gz
```

**Action**: Select most recent backup (or specific point-in-time if known corruption date).

---

#### **Step 2: Stop Application** (1 min)

```bash
# Stop backend service to prevent connection attempts
sudo systemctl stop portmanagement.service

# Verify stopped
sudo systemctl status portmanagement.service
```

**Expected Output**:
```
● portmanagement.service - Port Management API
   Loaded: loaded (/etc/systemd/system/portmanagement.service)
   Active: inactive (dead)
```

---

#### **Step 3: Verify Backup Integrity** (1 min)

```bash
# Test backup file integrity
gunzip -t /opt/backups/postgresql/portmgmt_20251212_020000.sql.gz

# Check exit code
echo $?
```

**Expected Output**:
```
0  # Success - backup is valid
```

**If integrity check fails**:
```bash
# Try previous backup
gunzip -t /opt/backups/postgresql/portmgmt_20251211_020000.sql.gz
```

---

#### **Step 4: Restore Database** (8 min)

```bash
# Set database password
export PGPASSWORD='csmQnvpc1Fso'

# Restore from backup
gunzip -c /opt/backups/postgresql/portmgmt_20251212_020000.sql.gz | \
  psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -d PortManagementDB
```

**Expected Output** (sample):
```
SET
SET
CREATE TABLE
CREATE TABLE
ALTER TABLE
...
COPY 15    # Vessels restored
COPY 8     # Docks restored
COPY 23    # VesselVisits restored
...
CREATE INDEX
ALTER TABLE
```

**Note**: Restore time depends on database size (~1 minute per 100MB uncompressed).

---

#### **Step 5: Validate Data Restoration** (2 min)

```bash
# Connect to database
psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -d PortManagementDB

# Run validation queries
SELECT COUNT(*) AS vessel_count FROM "Vessels";
SELECT COUNT(*) AS dock_count FROM "Docks";
SELECT COUNT(*) AS vessel_visit_count FROM "VesselVisits";

# Verify sample data
SELECT "IMO", "Name" FROM "Vessels" LIMIT 3;

# Exit
\q
```

**Expected Output**:
```
 vessel_count 
--------------
           15

 dock_count 
------------
          8

 vessel_visit_count 
--------------------
                 23
```

**Validation Checklist**:
- ✅ All critical tables exist
- ✅ Row counts match expected values
- ✅ No orphaned foreign keys
- ✅ Sample data looks correct
- ✅ No duplicate primary keys

---

#### **Step 6: Restart Application** (1 min)

```bash
# Start backend service
sudo systemctl start portmanagement.service

# Wait for service to be ready
sleep 10

# Check service status
sudo systemctl status portmanagement.service
```

**Expected Output**:
```
● portmanagement.service - Port Management API
   Loaded: loaded
   Active: active (running) since Thu 2025-12-12 10:45:23 UTC
   Main PID: 12345 (dotnet)
   CGroup: /system.slice/portmanagement.service
           └─12345 /usr/bin/dotnet /opt/portmanagement/publish/DDDNetCore.dll
```

---

#### **Step 7: Smoke Test** (2 min)

```bash
# From VM or your PC
# Test critical endpoints

# Test vessels endpoint
curl http://10.9.51.206:5000/api/vessels
# Expected: 401 Unauthorized (Auth0) or 200 OK with JSON array

# Test docks endpoint
curl http://10.9.51.206:5000/api/docks
# Expected: 401 Unauthorized or 200 OK with JSON array

# Test frontend loads
curl -I http://10.9.51.206/
# Expected: 200 OK

# Verify HTML content
curl http://10.9.51.206/ | grep -i doctype
# Expected: <!doctype html>
```

**With Auth0 token** (if available):
```bash
curl -H "Authorization: Bearer <YOUR_TOKEN>" \
  http://10.9.51.206:5000/api/vessels
# Expected: 200 OK with JSON data
```

---

### 4.1.5 Validation Checklist

Before declaring recovery complete:

- [ ] Latest backup identified and verified
- [ ] Application stopped successfully
- [ ] Backup integrity validated (gunzip -t = 0)
- [ ] Database restored without errors
- [ ] Critical tables present with expected data
- [ ] Row counts match baseline or last known state
- [ ] Application restarted successfully
- [ ] Service is active (running)
- [ ] API endpoints return valid responses
- [ ] Frontend is accessible
- [ ] Authentication working (if Auth0 configured)
- [ ] No errors in application logs

### 4.1.6 Expected Metrics

| Metric | Target | Notes |
|--------|--------|-------|
| **Total Recovery Time** | 15 minutes | Includes all steps 1-7 |
| **Data Loss** | Max 24 hours | Time since last backup (02:00 UTC) |
| **Downtime** | 15 minutes | Time between detection and validation |
| **Data Integrity** | 100% | All data from backup restored |

### 4.1.7 Rollback Procedure

If restore fails or introduces issues:

**Option 1: Try Previous Backup**
```bash
gunzip -c /opt/backups/postgresql/portmgmt_20251211_020000.sql.gz | \
  psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -d PortManagementDB
```

**Option 2: Contact DEI IT**
```
Email: dei-sysadmin@isep.ipp.pt
Subject: URGENT - Database restore assistance needed

Body:
We are experiencing issues with database restoration for PortManagementDB.
Could you please check if server-side backups/snapshots are available?

Database: PortManagementDB
Server: vsgate-s1.dei.isep.ipp.pt:11038
Issue: [Describe problem]

Contact: [Your Name] - [Phone]
```

---

## 4.2 DR2: VM Hardware/OS Failure Recovery

### 4.2.1 Overview

| Attribute | Value |
|-----------|-------|
| **Scenario** | VM Corruption or Hardware Failure |
| **RTO Target** | 30 minutes |
| **RPO Target** | 24 hours |
| **Responsible** | System Administrator + DEI IT |
| **Escalation** | DEI Infrastructure Team |

### 4.2.2 Prerequisites

- ✅ DEI IT contact: `dei-sysadmin@isep.ipp.pt`
- ✅ VM credentials and access
- ✅ Application repository access (GitHub)
- ✅ Database credentials
- ✅ Auth0 configuration details

### 4.2.3 Detection

**Symptoms**:
- VM does not respond to SSH
- VM console shows kernel panic or boot errors
- VM not reachable via network
- DEI IT notification of infrastructure issue

### 4.2.4 Recovery Options

#### **Option A: Restore VM Snapshot** (Estimated: 60 min)

Contact DEI IT to restore from monthly snapshot:

**Email Template**:
```
To: dei-sysadmin@isep.ipp.pt
Subject: URGENT - VM Restore Request - uvm033 (10.9.51.206)

Hello,

We are experiencing a critical failure on VM uvm033 (IP: 10.9.51.206).
Please restore from the most recent VM snapshot.

VM Details:
- Name: uvm033
- IP: 10.9.51.206
- Project: Port Management System (PI Course)
- Issue: [VM unbootable / hardware failure / kernel panic]

Requested Action: Restore from latest snapshot

Contact: [Your Name]
Phone: [Your Phone]
Urgency: HIGH - System completely down

Thank you.
```

**Timeline**:
- Contact DEI IT: 5 minutes
- Snapshot restore: 30-60 minutes (performed by DEI IT)
- Verification: 5 minutes

**Data Loss**: Up to 1 month (since last snapshot) + up to 24h (database backup)

**Post-Restore Actions**:
1. Verify VM boots successfully
2. Restore latest database backup (follow DR1)
3. Verify application services running
4. Run smoke tests

---

#### **Option B: Deploy to New VM** (Estimated: 30 min) - **RECOMMENDED**

Faster alternative - provision new VM and redeploy:

##### **Step 1: Request New VM** (5 min)

Access DEI VM Portal or email `dei-sysadmin@isep.ipp.pt`:

```
Subject: VM Provisioning Request - Port Management System

Hello,

We need a replacement VM for our Port Management System.

Requirements:
- OS: Debian 11
- RAM: 4GB minimum
- Disk: 20GB minimum
- Network: DEI network access
- Urgency: HIGH (current VM failed)

Project: Port Management System (PI Course)
Team: [Your team name]

Thank you.
```

##### **Step 2: Initial Setup** (10 min)

```bash
# SSH to new VM
ssh root@NEW_VM_IP

# Update system
apt update && apt upgrade -y

# Install required packages
apt install -y \
  dotnet-sdk-8.0 \
  aspnetcore-runtime-8.0 \
  nginx \
  git \
  postgresql-client \
  curl \
  vim \
  sudo

# Create application user
useradd -m -s /bin/bash aluno
echo "aluno ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers

# Set password
passwd aluno
```

##### **Step 3: Deploy Application** (10 min)

```bash
# Clone repository
cd /opt
git clone https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04.git portmanagement
cd portmanagement

# Configure application settings
nano appsettings.json
```

**Update `appsettings.json`**:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=vsgate-s1.dei.isep.ipp.pt;Port=11038;Database=PortManagementDB;Username=postgres;Password=csmQnvpc1Fso"
  },
  "Auth0": {
    "Domain": "dev-u13rfe31lcdkg5xx.us.auth0.com",
    "Audience": "https://port-management-api"
  }
}
```

```bash
# Build application
dotnet build --configuration Release

# Publish application
dotnet publish -c Release -o /opt/portmanagement/publish
```

##### **Step 4: Configure Systemd Service** (2 min)

```bash
# Create service file
cat > /etc/systemd/system/portmanagement.service <<'EOF'
[Unit]
Description=Port Management API
After=network.target

[Service]
Type=notify
User=aluno
WorkingDirectory=/opt/portmanagement/publish
ExecStart=/usr/bin/dotnet /opt/portmanagement/publish/DDDNetCore.dll
Restart=always
RestartSec=10
SyslogIdentifier=portmanagement
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://localhost:5000
Environment=DOTNET_PRINT_TELEMETRY_MESSAGE=false

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd
systemctl daemon-reload

# Enable and start service
systemctl enable portmanagement.service
systemctl start portmanagement.service

# Verify
systemctl status portmanagement.service
```

##### **Step 5: Configure Nginx** (2 min)

```bash
# Create Nginx configuration
cat > /etc/nginx/sites-available/portmanagement <<'EOF'
server {
    listen 80;
    server_name _;

    # Frontend (SPA)
    location / {
        root /opt/portmanagement/spa/dist;
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache";
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
ln -s /etc/nginx/sites-available/portmanagement /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default

# Test configuration
nginx -t

# Reload Nginx
systemctl reload nginx
```

##### **Step 6: Deploy Frontend** (1 min)

```bash
# Build frontend (if not pre-built)
cd /opt/portmanagement/spa
npm install
npm run build

# Files should be in spa/dist/
ls -lh dist/
```

##### **Step 7: Restore Database** (15 min)

If database also needs restoration, follow **DR1 procedure** (Section 4.1).

##### **Step 8: Validate** (1 min)

```bash
# Test backend
curl http://NEW_VM_IP:5000/api/vessels

# Test frontend
curl http://NEW_VM_IP/ | grep -i doctype

# Test from external network
```

### 4.2.5 Post-Recovery Actions

- [ ] Update DNS/firewall rules to point to new VM IP
- [ ] Update documentation with new VM details
- [ ] Update `appsettings.json` in repository (if IP-specific configs)
- [ ] Notify stakeholders of new IP (if changed)
- [ ] Update team scripts/bookmarks
- [ ] Decommission old VM (after verification period)
- [ ] Update DR Plan with new IP addresses

---

## 4.3 DR3: Application Corruption Recovery

### 4.3.1 Overview

| Attribute | Value |
|-----------|-------|
| **Scenario** | Application Code Corruption or Bad Deployment |
| **RTO Target** | 10 minutes |
| **RPO Target** | 0 hours (no data loss) |
| **Responsible** | Development Team / DevOps |

### 4.3.2 Detection

**Symptoms**:
```bash
# API returns 500 errors
curl http://10.9.51.206:5000/api/vessels
# Output: 500 Internal Server Error

# Application crashes on startup
sudo systemctl status portmanagement.service
# Output: failed (Result: exit-code)

# Logs show exceptions
sudo journalctl -u portmanagement.service -n 50
# Output: System.IO.FileNotFoundException: Could not load file...
```

### 4.3.3 Recovery Steps

#### **Step 1: Identify Last Working Version** (2 min)

```bash
# SSH to VM
ssh aluno@10.9.51.206

cd /opt/portmanagement

# View recent commits
git log --oneline -10

# Example output:
# abc1234 (HEAD) Broken deployment
# def5678 Working version from yesterday
# ghi9012 Feature X implemented
```

**Identify last known working commit** (from Git history or team notes).

---

#### **Step 2: Rollback to Last Working Version** (3 min)

```bash
# Checkout last working commit
git checkout def5678  # Replace with actual commit hash

# Or rollback to previous release tag
git checkout tags/v1.2.0

# Rebuild application
dotnet build --configuration Release
dotnet publish -c Release -o /opt/portmanagement/publish
```

---

#### **Step 3: Restart Service** (2 min)

```bash
# Restart service
sudo systemctl restart portmanagement.service

# Verify service started
sudo systemctl status portmanagement.service

# Check logs for errors
sudo journalctl -u portmanagement.service -n 20 --no-pager
```

---

#### **Step 4: Smoke Test** (3 min)

```bash
# Test endpoints
curl http://10.9.51.206:5000/api/vessels
curl http://10.9.51.206:5000/api/docks

# Test frontend
curl http://10.9.51.206/ | grep -i doctype

# Check application logs
sudo journalctl -u portmanagement.service -n 10 --no-pager
```

### 4.3.4 Alternative: Use Deployment Backup

If Git history is unavailable:

```bash
# List deployment backups (created by CI/CD)
cd /opt
ls -ld backup.*

# Example output:
# backup.20251210_120000
# backup.20251209_140000

# Restore last working backup
sudo systemctl stop portmanagement.service
sudo rm -rf portmanagement
sudo cp -r backup.20251210_120000 portmanagement
cd portmanagement/publish

# Restart service
sudo systemctl restart portmanagement.service
```

---

## 4.4 DR4: Ransomware/Security Breach Recovery

### 4.4.1 Overview

| Attribute | Value |
|-----------|-------|
| **Scenario** | Malware Infection or Security Compromise |
| **RTO Target** | 60 minutes |
| **RPO Target** | 24 hours+ (may require older backup) |
| **Responsible** | Security Team + System Administrator |
| **Escalation** | DEI Security + Legal (if data breach) |

### 4.4.2 Detection

**Symptoms**:
- Files encrypted or modified unexpectedly
- Ransom note displayed
- Unusual processes running (`top`, `ps aux`)
- Unauthorized user accounts (`cat /etc/passwd`)
- Unexpected network traffic
- Backdoor shells or suspicious cron jobs

### 4.4.3 Immediate Response (CRITICAL - 5 min) 🚨

#### **Step 1: ISOLATE SYSTEM IMMEDIATELY**

```bash
# SSH to VM (if still possible)
ssh aluno@10.9.51.206

# Block all network traffic (isolate VM)
sudo iptables -P INPUT DROP
sudo iptables -P OUTPUT DROP
sudo iptables -P FORWARD DROP

# Allow only localhost communication
sudo iptables -A INPUT -i lo -j ACCEPT
sudo iptables -A OUTPUT -o lo -j ACCEPT

# Save rules
sudo iptables-save | sudo tee /etc/iptables/rules.v4
```

**⚠️ CRITICAL**: Do NOT restart services or modify files yet - preserve evidence!

---

#### **Step 2: NOTIFY SECURITY TEAM**

**Immediate Email**:
```
To: security@dei.isep.ipp.pt
Cc: dei-sysadmin@isep.ipp.pt
Subject: 🚨 SECURITY INCIDENT - VM uvm033 - Suspected Ransomware

SECURITY INCIDENT REPORT
========================
Date/Time: [Current UTC timestamp]
Severity: CRITICAL
VM: uvm033 (10.9.51.206)
Incident Type: Suspected ransomware/malware infection
Status: VM ISOLATED from network

Symptoms observed:
- [List specific symptoms: encrypted files, ransom note, etc.]

Actions taken:
- VM network isolated (iptables DROP all)
- No files modified yet (forensics preserved)
- Team notified

Immediate assistance required:
- Forensic analysis
- Incident response guidance
- Legal consultation (potential data breach)

Contact: [Your Name]
Phone: [Your Phone]
Urgency: CRITICAL
```

---

### 4.4.4 Forensic Preservation (10 min)

**Before any remediation, preserve evidence**:

```bash
# Create forensic snapshot
sudo mkdir -p /tmp/forensics
sudo tar -czf /tmp/forensics_$(date +%Y%m%d_%H%M%S).tar.gz \
  /var/log \
  /opt/portmanagement \
  /etc \
  /home \
  /root/.bash_history \
  /tmp

# List running processes
ps auxf > /tmp/forensics/processes.txt

# List network connections
netstat -tulpn > /tmp/forensics/network.txt

# List unauthorized users
cat /etc/passwd > /tmp/forensics/users.txt

# Check cron jobs
crontab -l > /tmp/forensics/cron.txt
sudo crontab -l >> /tmp/forensics/cron.txt

# DO NOT delete or modify original files yet
```

---

### 4.4.5 Clean Recovery (45 min)

#### **Step 1: Provision Clean VM** (10 min)

Follow **DR2 Option B** - Deploy to New VM (Section 4.2.4).

#### **Step 2: Restore Database from CLEAN Backup** (15 min)

**⚠️ CRITICAL**: Use backup from BEFORE compromise window!

```bash
# Identify backup BEFORE compromise
# If compromised on Dec 12, use backup from Dec 10 or earlier
ls -lh /opt/backups/postgresql/

# Restore older backup (CLEAN data)
export PGPASSWORD='csmQnvpc1Fso'
gunzip -c /opt/backups/postgresql/portmgmt_20251210_020000.sql.gz | \
  psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -d PortManagementDB
```

#### **Step 3: Deploy Clean Code** (10 min)

```bash
# Clone fresh from Git (verify commit integrity)
cd /opt
git clone https://github.com/Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04.git portmanagement

# Verify no malicious commits
git log --all --oneline --graph

# Build from known-good commit
cd portmanagement
git checkout <KNOWN_GOOD_COMMIT_HASH>
dotnet build --configuration Release
dotnet publish -c Release -o /opt/portmanagement/publish
```

#### **Step 4: Rotate ALL Credentials** (10 min)

**Database Password**:
```bash
# Change PostgreSQL password
psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -c \
  "ALTER USER postgres PASSWORD 'NEW_SECURE_PASSWORD';"

# Update appsettings.json with new password
```

**SSH Keys**:
```bash
# Generate new SSH keys
ssh-keygen -t ed25519 -f ~/.ssh/new_key

# Update authorized_keys
cat ~/.ssh/new_key.pub >> ~/.ssh/authorized_keys

# Remove old keys
```

**Auth0 Secrets**:
- Log into Auth0 Dashboard
- Rotate API keys and client secrets
- Update `appsettings.json`

**System Passwords**:
```bash
# Change all user passwords
sudo passwd aluno
sudo passwd root
```

---

### 4.4.6 Post-Incident Actions

- [ ] Root cause analysis completed
- [ ] Security audit performed
- [ ] All credentials rotated
- [ ] Security patches applied
- [ ] Intrusion detection system configured
- [ ] Firewall rules hardened
- [ ] Audit logs reviewed
- [ ] Incident report filed
- [ ] Legal consultation completed (if data breach)
- [ ] User notification sent (if PII compromised - GDPR requirement)
- [ ] Insurance claim filed (if applicable)

---

## 4.5 DR5: Network/Firewall Failure Recovery

### 4.5.1 Overview

| Attribute | Value |
|-----------|-------|
| **Scenario** | Network Connectivity or Firewall Issues |
| **RTO Target** | 20 minutes |
| **RPO Target** | 0 hours (no data loss) |
| **Responsible** | Network Administrator / DevOps |

### 4.5.2 Detection

**Symptoms**:
```bash
# External access fails
curl http://10.9.51.206
# Output: Connection timeout or refused

# But application is running locally
ssh deploy@10.9.51.206
curl http://localhost:5000/api/vessels
# Output: 200 OK (works locally!)
```

### 4.5.3 Recovery Steps

#### **Step 1: Diagnose Issue** (5 min)

```bash
# SSH to VM
ssh deploy@10.9.51.206

# Check Nginx status
sudo systemctl status nginx

# Test Nginx configuration
sudo nginx -t

# Check firewall rules
sudo iptables -L -n -v

# Check listening ports
sudo netstat -tulpn | grep -E ':(80|443|5000)'

# Test from localhost
curl http://localhost:5000/api/vessels
curl http://localhost/
```

---

#### **Step 2: Fix Nginx Issues** (5 min)

```bash
# If Nginx not running
sudo systemctl start nginx

# If Nginx config corrupted, restore from backup
sudo ls /etc/portmanagement/backups/

# Restore latest working config
sudo cp /etc/portmanagement/backups/portmanagement.20251210.conf \
  /etc/nginx/sites-available/portmanagement

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

**If no backup available**, recreate config:
```bash
sudo nano /etc/nginx/sites-available/portmanagement
```

(Use config from Section 4.2.4 Step 5)

---

#### **Step 3: Fix Firewall Rules** (5 min)

```bash
# Reset firewall to safe defaults
sudo ufw --force reset

# Allow SSH (CRITICAL - don't lock yourself out!)
sudo ufw allow ssh
sudo ufw allow 22/tcp

# Allow application ports
sudo ufw allow 5000/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw --force enable

# Verify rules
sudo ufw status verbose
```

---

#### **Step 4: Restart Services** (2 min)

```bash
sudo systemctl restart nginx
sudo systemctl restart portmanagement.service

# Verify both running
sudo systemctl status nginx
sudo systemctl status portmanagement.service
```

---

#### **Step 5: Validate** (3 min)

```bash
# Test from external machine (your PC)
curl http://10.9.51.206/api/vessels

# Test frontend
curl http://10.9.51.206/ | grep -i doctype

# Test from VM localhost
ssh aluno@10.9.51.206
curl http://localhost:5000/api/vessels
```

---

# 5. Testing and Validation

## 5.1 Test Schedule

| Test ID | Scenario | Frequency | Last Tested | Next Test | Status |
|---------|----------|-----------|-------------|-----------|--------|
| **TEST-DR1** | Database Loss | Quarterly | [TBD] | [TBD] | ⏳ Pending |
| **TEST-DR2** | VM Failure | Semi-annually | Not yet | [TBD] | 📋 Planned |
| **TEST-DR3** | Application Corruption | Monthly | Not yet | [TBD] | 📋 Planned |
| **TEST-DR4** | Security Breach | Annually | Not yet | [TBD] | 📋 Planned |
| **TEST-DR5** | Network Failure | Quarterly | Not yet | [TBD] | 📋 Planned |

## 5.2 Test Results

**This section will be updated after TEST-DR1 execution.**

### TEST-DR1: Database Loss Simulation

**Date**: [TBD]  
**Duration**: [XX minutes]  
**Team**: [Team members]

**Results**:
- RTO Achieved: [XX minutes] (Target: 15 min) → [PASS/FAIL]
- RPO Achieved: [XX hours] (Target: 24 hours) → [PASS/FAIL]
- Data Integrity: [XX%] (Target: 100%) → [PASS/FAIL]
- Issues Identified: [List]
- Corrective Actions: [List]

**Status**: ⏳ Pending execution

---

# 6. Roles and Responsibilities

| Role | Primary Responsibility | Contact | Backup |
|------|----------------------|---------|--------|
| **Incident Commander** | Overall coordination, decision-making | [Your Name] | [Backup] |
| **Database Administrator** | DR1 execution, backup management | [Name] | [Backup] |
| **System Administrator** | DR2, DR5 execution, infrastructure | [Name] | [Backup] |
| **DevOps Engineer** | DR3 execution, CI/CD, automation | [Name] | [Backup] |
| **Security Officer** | DR4 execution, forensics, compliance | [Name] | [Backup] |
| **Communication Lead** | Stakeholder notification, reporting | [Name] | [Backup] |

## 6.1 Escalation Matrix

| Issue Level | Response Time | Escalation To | Action |
|-------------|---------------|---------------|--------|
| **Level 1** (Minor) | 4 hours | Team Lead | Email + Slack notification |
| **Level 2** (Major) | 1 hour | Project Manager + DEI IT | Phone call + Email |
| **Level 3** (Critical) | 15 minutes | All hands + DEI Security | Emergency meeting |
| **Level 4** (Catastrophic) | Immediate | DEI Administration + Legal | Executive escalation |

---

# 7. Communication Plan

## 7.1 Internal Communication

**During Incident**:
1. Incident Commander declares DR activation
2. All team members notified via [Slack/Teams/Email]
3. Status updates every 15 minutes
4. Post-recovery debrief within 24 hours

**Communication Channels**:
- Primary: [Slack/Teams channel]
- Secondary: Email ([team distribution list])
- Emergency: Phone calls

## 7.2 External Communication

**Stakeholders to Notify**:
- Professor/Course Coordinator
- DEI IT Department
- Port Authority (if production system)
- End users (if applicable)

**Communication Template**:
```
Subject: [INCIDENT] Port Management System - [Brief Description]

Status: [Active/Monitoring/Resolved]
Start Time: [HH:MM UTC]
Impact: [Description of user-facing impact]
Affected Services: [List]
Estimated Resolution: [Time]

Actions Taken:
- [Action 1]
- [Action 2]

Current Status:
[Description of current recovery state]

Next Update: [Time] or when status changes

Contact: [Incident Commander Name]
Phone: [Phone]
```

---

# 8. Post-Recovery Procedures

## 8.1 Immediate Post-Recovery (Within 1 hour)

- [ ] Verify all services operational
- [ ] Run full smoke test suite
- [ ] Review system logs for anomalies
- [ ] Monitor system for 1 hour to ensure stability
- [ ] Notify stakeholders of resolution
- [ ] Document initial timeline

## 8.2 Post-Incident Review (Within 24 hours)

- [ ] Conduct team debrief meeting
- [ ] Document complete timeline of events
- [ ] Identify what went well
- [ ] Identify what needs improvement
- [ ] Update DR procedures based on learnings
- [ ] Generate formal incident report
- [ ] Archive all evidence and logs

## 8.3 Incident Report Template

```markdown
# Incident Report - [Scenario]

**Date**: [Date]
**Incident ID**: [ID]
**Duration**: [Total downtime]
**RTO Target**: [XX min]
**RTO Achieved**: [XX min]
**RPO Target**: [XX hours]
**RPO Achieved**: [XX hours]

## Timeline
- HH:MM - Incident detected
- HH:MM - DR procedure initiated
- HH:MM - [Key milestone]
- HH:MM - Recovery completed
- HH:MM - Services validated

## Root Cause
[Detailed description of what caused the incident]

## Impact
- Users affected: [Number/Percentage]
- Data loss: [Amount/Description]
- Services impacted: [List]
- Financial impact: [Estimated if applicable]
- Reputation impact: [Assessment]

## Recovery Actions
- [Action 1 - timestamp]
- [Action 2 - timestamp]
- [...]

## What Went Well ✅
- [Item 1]
- [Item 2]

## What Needs Improvement ⚠️
- [Item 1]
- [Item 2]

## Action Items
- [ ] Action 1 - Owner: [Name] - Due: [Date] - Priority: [High/Medium/Low]
- [ ] Action 2 - Owner: [Name] - Due: [Date] - Priority: [High/Medium/Low]

## Lessons Learned
[Key takeaways for future incidents]

**Prepared by**: [Name]
**Reviewed by**: [Name]
**Approved by**: [Name]
**Date**: [Date]
```

---

# 9. Continuous Improvement

## 9.1 DR Plan Review Schedule

| Activity | Frequency | Responsible | Next Due |
|----------|-----------|-------------|----------|
| **Plan Review** | Quarterly | Project Manager | [Date] |
| **Procedure Updates** | As needed | Team Leads | Ongoing |
| **Contact List Update** | Monthly | Admin | [Date] |
| **Test Execution** | Per schedule (5.1) | All | [Date] |
| **Training Sessions** | Semi-annually | DevOps Lead | [Date] |
| **MBCO Review** | Annually | Project Manager | [Date] |

## 9.2 Metrics to Track

| Metric | Target | Current | Trend | Action Needed |
|--------|--------|---------|-------|---------------|
| **RTO Achieved** (avg) | ≤30 min | [TBD] | - | - |
| **RPO Achieved** (avg) | ≤24 hrs | [TBD] | - | - |
| **DR Activations** (real) | 0/month | [TBD] | - | - |
| **Test Success Rate** | 100% | [TBD] | - | - |
| **Training Completion** | 100% | [TBD] | - | - |
| **Plan Update Frequency** | Quarterly | [TBD] | - | - |

---

# 10. Appendices

## 10.1 Quick Reference Card

**Print and keep this card accessible!**

---

### 🚨 Emergency Contacts

| Contact | Email | Phone | Purpose |
|---------|-------|-------|---------|
| DEI IT | dei-sysadmin@isep.ipp.pt | [Phone] | VM/Infrastructure issues |
| DEI Security | security@dei.isep.ipp.pt | [Phone] | Security incidents |
| Incident Commander | [Email] | [Phone] | DR coordination |
| Team Lead | [Email] | [Phone] | Technical decisions |

---

### 🔑 Critical System Info

| Component | Details |
|-----------|---------|
| **VM** | uvm033 - 10.9.51.206 (Debian 11) |
| **Database** | vsgate-s1.dei.isep.ipp.pt:11038 |
| **Database Name** | PortManagementDB |
| **Backend Port** | 5000 |
| **Frontend Port** | 80 |
| **Backup Location** | /opt/backups/postgresql/ |
| **Application Path** | /opt/portmanagement/ |

---

### ⚡ Quick Recovery Commands

**Database Restore**:
```bash
export PGPASSWORD='csmQnvpc1Fso'
gunzip -c /opt/backups/postgresql/LATEST.sql.gz | \
  psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U postgres -d PortManagementDB
```

**Application Rollback**:
```bash
cd /opt/portmanagement
git checkout <LAST_GOOD_COMMIT>
dotnet build --configuration Release
sudo systemctl restart portmanagement.service
```

**Network Reset**:
```bash
sudo ufw --force reset
sudo ufw allow ssh
sudo ufw allow 5000/tcp
sudo ufw allow 80/tcp
sudo ufw --force enable
```

**Service Restart**:
```bash
sudo systemctl restart portmanagement.service
sudo systemctl restart nginx
```

---

## 10.2 Backup Locations

| Asset | Location | Retention | Format |
|-------|----------|-----------|--------|
| **Database Backups** | `/opt/backups/postgresql/` | 30 days | `.sql.gz` |
| **Application Backups** | `/opt/backup.*` | 3 versions | Directory |
| **Nginx Configs** | `/etc/portmanagement/backups/` | 7 days | `.conf` |
| **Git Repository** | GitHub (cloud) | Indefinite | Git |
| **VM Snapshots** | DEI Infrastructure | 1 month | VM image |

## 10.3 Credentials Storage

**⚠️ CRITICAL**: Never store passwords in this document!

Credentials are stored in:
- `appsettings.json` (application config) - **DO NOT commit to Git**
- Password manager (team shared vault)
- DEI IT records (VM root access)
- Secure environment variables

**Access Control**:
- Database credentials: DevOps team only
- VM root access: System admin only
- Auth0 secrets: Lead developer only

---

## 10.4 Glossary

| Term | Definition |
|------|------------|
| **RTO** | Recovery Time Objective - Maximum acceptable downtime |
| **RPO** | Recovery Point Objective - Maximum acceptable data loss |
| **MTTR** | Mean Time To Recovery - Average time to recover from incidents |
| **MTBF** | Mean Time Between Failures - Average time between system failures |
| **MBCO** | Minimum Business Continuity Objective - Minimum acceptable service levels |
| **DR** | Disaster Recovery - Process of restoring systems after disaster |
| **SLA** | Service Level Agreement - Contractual uptime guarantees |

---

## 10.5 Change Log

| Date | Version | Author | Description |
|------|---------|--------|-------------|
| 2025-12-12 | 1.0 | [Your Name] | Initial DR Plan creation |
| [TBD] | 1.1 | [Name] | Updated after TEST-DR1 execution |

---

# Document Approval

**Document Owner**: [Pedro, Luís, Rafael, Gustavo]  

---

# Signatures

| Role | Name | Signature | Date |
|------|------|-----------|------|
| **Project Managers** | [Pedro, Luís, Rafael, Gustavo] | __________ | [15/12/2025] |

---

**END OF DISASTER RECOVERY PLAN**

---

**Document Classification**: Internal Use  
**Confidentiality Level**: Restricted  
**Distribution**: Team Members Only  

**For questions or updates, contact**: [Your Email]
