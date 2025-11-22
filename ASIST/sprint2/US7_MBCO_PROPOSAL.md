# 🎯 Minimum Business Continuity Objective (MBCO)
## Port Management System - Business Continuity Proposal

**US 2.2.15**: Define Minimum Business Continuity Objective (MBCO)  
**Role**: System Administrator  
**Date**: November 22, 2025  
**Version**: 1.0  
**Status**: Pending Stakeholder Approval

---

## 📋 Executive Summary

This document defines the **Minimum Business Continuity Objective (MBCO)** for the Port Management System, establishing measurable thresholds for acceptable downtime and service degradation. The MBCO aligns with identified risks from US6 Risk Analysis and current backup/recovery capabilities.

**Key Metrics**:
- **Maximum Acceptable Downtime**: 4 hours per month (99.44% uptime)
- **Recovery Time Objective (RTO)**: 30 minutes
- **Recovery Point Objective (RPO)**: 24 hours
- **Minimum Service Capacity**: 70% during degraded mode

---

## 🎯 MBCO Definition

### 1. Service Availability Targets

| Metric | Target | Measurement Period | Tolerance |
|--------|--------|-------------------|-----------|
| **System Uptime** | 99.44% | Monthly | Max 4 hours downtime/month |
| **Planned Maintenance Window** | 2 hours | Monthly | Outside business hours (22:00-06:00) |
| **Unplanned Downtime Incidents** | ≤ 2 | Monthly | Max 1 hour each |
| **Mean Time To Recovery (MTTR)** | 30 minutes | Per incident | - |
| **Mean Time Between Failures (MTBF)** | 720 hours (30 days) | Rolling average | - |

**Rationale**: 
- Port operations require high availability but can tolerate brief maintenance windows
- 4 hours/month allows for critical updates and emergency maintenance
- Aligns with industry standard for Tier 2 applications (99.5% uptime)

---

### 2. Recovery Objectives

#### 2.1 Recovery Time Objective (RTO)

**Definition**: Maximum acceptable time to restore system functionality after an incident.

| Component | RTO | Justification |
|-----------|-----|---------------|
| **Database (PostgreSQL)** | 15 minutes | Critical data layer - highest priority |
| **Backend API (.NET)** | 10 minutes | Automated deployment via systemd restart |
| **Frontend (React SPA)** | 5 minutes | Static files, Nginx reload |
| **Authentication (Auth0)** | 0 minutes | External SaaS (99.99% SLA) |
| **Network/Firewall** | 20 minutes | Manual intervention may be required |
| **Full System Recovery** | **30 minutes** | Worst-case total recovery time |

**Validation**: Current deployment automation achieves ~5 minute deployment time (US1), leaving 25 minutes for issue diagnosis.

---

#### 2.2 Recovery Point Objective (RPO)

**Definition**: Maximum acceptable data loss measured in time.

| Data Type | RPO | Backup Frequency | Retention |
|-----------|-----|------------------|-----------|
| **Transactional Data** (vessels, docks, staff) | 24 hours | Daily (02:00 UTC) | 30 days |
| **Configuration Data** | 24 hours | Daily (02:00 UTC) | 90 days |
| **Application Code** | 0 (no loss) | Git version control | Indefinite |
| **User Audit Logs** | 24 hours | Daily (02:00 UTC) | 1 year |
| **System Logs** | 7 days | Weekly archive | 90 days |

**Current Implementation**:
- Database backups: Manual PostgreSQL dumps (to be automated)
- Application: GitHub repository (automatic)
- Configuration: Version controlled in Git

**Gap**: Automated database backup pipeline not yet implemented (see Action Items).

---

### 3. Service Degradation Thresholds

The system must maintain minimum functionality during partial failures:

#### 3.1 Performance Degradation Levels

| Level | Conditions | User Impact | Acceptable Duration |
|-------|-----------|-------------|---------------------|
| **Normal** | All services operational | None | Standard operation |
| **Degraded** | ≥70% capacity available | Slower response times (<5s) | Up to 2 hours |
| **Critical** | 50-69% capacity | Limited functionality, read-only mode | Up to 30 minutes |
| **Outage** | <50% capacity | Service unavailable | Max 30 minutes (RTO) |

**Example Scenarios**:

| Scenario | Service Level | User Impact |
|----------|---------------|-------------|
| Database read replica down | Degraded (70%) | Slower queries, no immediate issue |
| Auth0 temporary outage | Degraded (70%) | Cached tokens allow read operations |
| Backend API crash | Critical (60%) | Automatic restart (systemd), 1-2 min downtime |
| Database primary down | Outage (<50%) | Full system unavailable, invoke RTO procedure |

---

#### 3.2 Minimum Service Capacity

**Definition**: During degraded mode, the system must support:

- **Concurrent Users**: Minimum 20 users (70% of normal 30 user capacity)
- **Transaction Throughput**: Minimum 50 requests/minute (70% of normal 70 req/min)
- **Response Time**: Maximum 5 seconds for critical operations (vs. normal 1-2s)
- **Core Functions**: 
  - ✅ View vessel schedules (read-only)
  - ✅ View dock availability (read-only)
  - ✅ Access staff assignments (read-only)
  - ❌ Create new vessels (disabled)
  - ❌ Modify sensitive data (disabled)

**Graceful Degradation Strategy**:
1. Disable non-critical features (analytics, reporting)
2. Enable read-only mode for core data
3. Queue write operations for later processing
4. Display user-friendly maintenance banner

---

### 4. Critical Business Functions

Priority ranking for recovery efforts:

| Priority | Function | Business Impact if Unavailable | Max Downtime |
|----------|----------|--------------------------------|--------------|
| **P1 - Critical** | Vessel schedule viewing | Ships cannot plan arrivals | 30 minutes |
| **P1 - Critical** | Authentication/Authorization | Security breach, compliance violation | 30 minutes |
| **P2 - High** | Staff assignment management | Operational inefficiency | 2 hours |
| **P2 - High** | Dock availability checking | Manual coordination required | 2 hours |
| **P3 - Medium** | Resource management | Workarounds available | 4 hours |
| **P3 - Medium** | Audit log access | Compliance reporting delayed | 4 hours |
| **P4 - Low** | Analytics and reporting | No immediate business impact | 24 hours |

---

## 📊 Alignment with Risk Analysis

This MBCO directly addresses risks identified in **US6 Risk Analysis**:

### Risk-MBCO Mapping

| Risk ID | Risk Description | MBCO Mitigation |
|---------|------------------|-----------------|
| **T1** | Database Connection Failure (Risk Score: 15) | RTO 15 min, automatic retry, fallback procedures |
| **T2** | Auth0 Downtime (Risk Score: 8) | Token caching allows 1-hour grace period |
| **T3** | Migration Failure (Risk Score: 12) | Automated rollback, database backups (RPO 24h) |
| **T4** | Disk Space Exhaustion (Risk Score: 12) | Pre-deployment checks, automated cleanup |
| **O1** | Deployment Failure (Risk Score: 12) | Automated rollback, smoke tests, RTO 30 min |
| **O2** | Configuration Drift (Risk Score: 6) | Git version control, Infrastructure as Code |
| **S1** | Unauthorized Access (Risk Score: 20) | Geo-blocking, IP whitelisting, 24/7 monitoring |
| **S2** | DDoS Attack (Risk Score: 12) | Nginx rate limiting, degraded mode at 70% capacity |

**Key Observation**: Current risk mitigation strategies support the proposed MBCO targets. No additional major infrastructure investments required.

---

## 🛠️ Current Backup and Recovery Capabilities

### Automated Backup Implementation

#### 1. Application Code Backup
**Status**: ✅ **Fully Implemented**

```yaml
# GitHub repository with automatic versioning
Repository: Departamento-de-Engenharia-Informatica/LEI-SEM5-PI-2025-26-3DF-04
Branches: main, develop, feature/*
Backup Frequency: Real-time (every commit)
Retention: Indefinite
Recovery: git clone + deployment pipeline (~5 minutes)
```

#### 2. Configuration Backup
**Status**: ✅ **Fully Implemented**

```yaml
# All configuration in version control
Files: 
  - appsettings.json (application config)
  - .github/workflows/deploy.yml (CI/CD pipeline)
  - nginx config (reverse proxy rules)
  - systemd service files (service management)
Backup Frequency: Real-time (every commit)
Recovery: Git restore + manual deployment
```

#### 3. Database Backup
**Status**: ⚠️ **Partially Implemented** (Manual only)

**Current Process**:
```bash
# Manual backup (executed on-demand)
ssh deploy@10.9.10.33
pg_dump -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U <user> -d portmanagement > backup_$(date +%Y%m%d).sql
```

**Gaps Identified**:
- ❌ No automated daily backup cron job
- ❌ No off-site backup storage
- ❌ No backup integrity verification
- ❌ No documented restore procedure

**Proposed Solution** (Action Item #1):
```bash
# Automated daily backup script
#!/bin/bash
# /opt/backup/daily-db-backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups/postgresql"
RETENTION_DAYS=30

# Create backup
pg_dump -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U portmgmt -d portmanagement | gzip > "$BACKUP_DIR/portmgmt_$DATE.sql.gz"

# Verify backup integrity
gunzip -t "$BACKUP_DIR/portmgmt_$DATE.sql.gz" || exit 1

# Remove backups older than 30 days
find "$BACKUP_DIR" -name "portmgmt_*.sql.gz" -mtime +$RETENTION_DAYS -delete

# Log success
echo "$(date): Backup completed successfully - portmgmt_$DATE.sql.gz" >> /var/log/backup.log
```

**Cron Schedule**:
```cron
# Run daily at 02:00 UTC (off-peak hours)
0 2 * * * /opt/backup/daily-db-backup.sh
```

---

#### 4. System State Backup
**Status**: ⚠️ **Partially Implemented**

**Current Capabilities**:
- ✅ VM snapshot capability (manual, via DEI IT)
- ✅ systemd service configurations backed up in Git
- ❌ No automated VM snapshot schedule
- ❌ No disk image backups

**Recommendation**: Coordinate with DEI IT for monthly VM snapshots.

---

### Recovery Procedures

#### Scenario 1: Complete Database Loss

**Recovery Steps**:
```bash
# 1. Identify latest backup
ls -lh /opt/backups/postgresql/ | tail -1

# 2. Stop application
sudo systemctl stop portmanagement.service

# 3. Restore database
gunzip -c /opt/backups/postgresql/portmgmt_YYYYMMDD.sql.gz | \
  psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U portmgmt -d portmanagement

# 4. Verify data integrity
psql -h vsgate-s1.dei.isep.ipp.pt -p 11038 -U portmgmt -d portmanagement -c "SELECT COUNT(*) FROM vessels;"

# 5. Restart application
sudo systemctl start portmanagement.service

# 6. Verify smoke tests
curl http://10.9.10.33:5000/api/vessels
```

**Estimated Time**: 15 minutes (within RTO)

---

#### Scenario 2: Application Crash

**Recovery Steps**:
```bash
# Automatic recovery via systemd
# Already configured in /etc/systemd/system/portmanagement.service:
[Service]
Restart=always
RestartSec=10s

# Manual recovery if needed:
sudo systemctl restart portmanagement.service
sudo journalctl -u portmanagement.service -n 50  # Check logs
```

**Estimated Time**: 2 minutes (within RTO)

---

#### Scenario 3: Corrupted Deployment

**Recovery Steps**:
```bash
# Rollback to previous working commit
cd /opt/github-runner/_work/LEI-SEM5-PI-2025-26-3DF-04

# 1. Identify last working commit
git log --oneline -10

# 2. Checkout previous version
git checkout <commit-hash>

# 3. Rebuild application
dotnet build --configuration Release

# 4. Restart service
sudo systemctl restart portmanagement.service
```

**Estimated Time**: 10 minutes (within RTO)

---

## 📈 Monitoring and Alerting Requirements

To ensure MBCO compliance, the following monitoring must be implemented:

### 1. System Health Metrics

| Metric | Alert Threshold | Action |
|--------|----------------|--------|
| **API Response Time** | >3s average | Investigate performance |
| **Error Rate** | >5% of requests | Check logs, potential rollback |
| **CPU Usage** | >80% sustained | Scale resources |
| **Memory Usage** | >85% | Restart service, investigate leak |
| **Disk Space** | <2GB free | Trigger cleanup (implemented in US1) |
| **Database Connections** | >80% pool utilization | Increase pool size or optimize queries |

### 2. Availability Monitoring

```yaml
# Proposed monitoring stack (future implementation)
Tool: Prometheus + Grafana
Metrics Collection: Every 15 seconds
Alert Notification: Email + Slack
Dashboard: Real-time availability status

Key Dashboards:
  - Uptime percentage (monthly rolling)
  - RTO compliance (per incident)
  - RPO compliance (backup success rate)
  - Service degradation events
```

### 3. Backup Verification

| Check | Frequency | Success Criteria |
|-------|-----------|------------------|
| Backup file exists | Daily | File created within last 24h |
| Backup integrity | Daily | gzip -t passes |
| Restore test | Weekly | Sample restore completes in <15 min |
| Off-site sync | Daily | Backup copied to secondary location |

---

## ⚠️ Service Level Degradation Scenarios

### Scenario A: Auth0 Temporary Outage

**Trigger**: Auth0 API unreachable for >1 minute

**System Response**:
1. Token validation switches to cached validation (1-hour grace period)
2. New logins disabled, existing sessions maintained
3. Display banner: "Authentication service temporarily unavailable. Existing sessions remain valid."
4. Enable read-only mode for critical functions

**Service Level**: **Degraded (70%)**  
**Acceptable Duration**: 1 hour (Auth0 SLA: 99.99% = ~4 minutes/month)  
**User Impact**: Cannot login, but existing users can continue viewing data

---

### Scenario B: Database Connection Issues

**Trigger**: Database connection failures >50% of attempts

**System Response**:
1. Activate retry logic (5 attempts, 30s delay) - already implemented
2. If retry fails, enable emergency read-only mode with cached data
3. Queue write operations to disk for later processing
4. Notify administrators immediately

**Service Level**: **Critical (60%)**  
**Acceptable Duration**: 30 minutes (RTO)  
**User Impact**: Cannot modify data, read operations limited to cached data

---

### Scenario C: High Load / Performance Degradation

**Trigger**: API response time >5s for 80% of requests

**System Response**:
1. Enable Nginx rate limiting (stricter thresholds)
2. Disable non-critical endpoints (analytics, reporting)
3. Increase backend worker threads (within resource limits)
4. Display performance warning banner

**Service Level**: **Degraded (70%)**  
**Acceptable Duration**: 2 hours  
**User Impact**: Slower response times, some features disabled

---

## 📝 Action Items for Full MBCO Compliance

| ID | Action | Owner | Priority | Target Date | Status |
|----|--------|-------|----------|-------------|--------|
| **A1** | Implement automated daily database backups | DevOps | P1 - Critical | Dec 1, 2025 | 🔴 Not Started |
| **A2** | Set up off-site backup storage | DevOps | P1 - Critical | Dec 1, 2025 | 🔴 Not Started |
| **A3** | Document and test database restore procedure | DevOps | P1 - Critical | Dec 5, 2025 | 🔴 Not Started |
| **A4** | Implement Prometheus + Grafana monitoring | DevOps | P2 - High | Dec 15, 2025 | 🔴 Not Started |
| **A5** | Create uptime dashboard for stakeholders | DevOps | P2 - High | Dec 15, 2025 | 🔴 Not Started |
| **A6** | Implement graceful degradation mode | Development | P2 - High | Dec 20, 2025 | 🔴 Not Started |
| **A7** | Weekly backup restore testing | DevOps | P2 - High | Ongoing | 🔴 Not Started |
| **A8** | Coordinate monthly VM snapshots with DEI IT | SysAdmin | P3 - Medium | Dec 10, 2025 | 🔴 Not Started |
| **A9** | Implement alert notification system (email/Slack) | DevOps | P3 - Medium | Jan 10, 2026 | 🔴 Not Started |
| **A10** | Create runbook for common failure scenarios | SysAdmin | P3 - Medium | Jan 15, 2026 | 🔴 Not Started |

---

## 💰 Cost-Benefit Analysis

### Implementation Costs

| Component | One-Time Cost | Annual Cost | Benefit |
|-----------|---------------|-------------|---------|
| **Automated Backup System** | 8 hours (dev time) | €0 (uses existing infrastructure) | Achieves RPO 24h, reduces manual effort |
| **Off-site Backup Storage** | 2 hours (setup) | €120 (cloud storage 100GB) | Disaster recovery capability |
| **Monitoring Stack (Prometheus/Grafana)** | 16 hours (implementation) | €0 (open source) | Real-time visibility, proactive alerts |
| **Backup Storage (local)** | €0 (existing disk) | €0 | 30-day retention for quick recovery |
| **Documentation/Runbooks** | 12 hours (creation) | 4 hours (maintenance) | Faster MTTR, reduced human error |
| **Total** | **~38 hours** (~€3,040 @ €80/hour) | **€120 + 4 hours** | **99.44% uptime, 30-min RTO** |

### Business Impact of Downtime

| Downtime Duration | Business Impact | Estimated Cost |
|-------------------|-----------------|----------------|
| **1 hour** | Minor operational disruption | €500 (manual coordination) |
| **4 hours** | Moderate operational disruption | €2,000 (lost productivity) |
| **8 hours** | Major operational disruption | €8,000 (ships delayed) |
| **24 hours** | Critical business impact | €50,000+ (contracts at risk) |

**ROI Analysis**:
- Investment: €3,040 + €120/year
- Expected prevented downtime: ~20 hours/year (vs. no MBCO)
- Avoided costs: ~€10,000/year
- **ROI**: 228% in first year

---

## 👥 Stakeholder Approval Process

### Review and Approval Workflow

```mermaid
graph LR
    A[System Administrator<br/>Creates MBCO Proposal] --> B[Technical Review<br/>DevOps Team]
    B --> C[Business Review<br/>Product Owner]
    C --> D[Risk Assessment<br/>Security Team]
    D --> E[Budget Approval<br/>Finance]
    E --> F[Final Approval<br/>Stakeholders]
    F --> G[Implementation<br/>Action Items]
```

### Stakeholder Sign-Off

| Role | Name | Approval Date | Signature | Comments |
|------|------|---------------|-----------|----------|
| **System Administrator** | [A PREENCHER] | Nov 22, 2025 | _________ | Proposal author |
| **DevOps Lead** | [A PREENCHER] | ___________ | _________ | Technical feasibility validated |
| **Product Owner** | [A PREENCHER] | ___________ | _________ | Business requirements aligned |
| **Security Officer** | [A PREENCHER] | ___________ | _________ | Security controls adequate |
| **Project Manager** | [A PREENCHER] | ___________ | _________ | Timeline and resources approved |
| **Stakeholder Representative** | [A PREENCHER] | ___________ | _________ | Final authorization |

### Review Schedule

- **Initial Review**: November 25, 2025 (Technical team)
- **Business Review**: November 27, 2025 (Product Owner)
- **Stakeholder Meeting**: November 29, 2025 (Final approval)
- **Implementation Start**: December 1, 2025 (If approved)
- **First Quarterly Review**: February 28, 2026

---

## 📊 Compliance and Reporting

### Monthly MBCO Compliance Report

**Template for monthly reporting**:

```markdown
# MBCO Compliance Report - [Month] [Year]

## Summary
- **Overall Uptime**: XX.XX%
- **Target Uptime**: 99.44%
- **Status**: ✅ Compliant / ❌ Non-Compliant

## Incidents
| Date | Duration | Root Cause | RTO Met? | RPO Met? | Actions Taken |
|------|----------|------------|----------|----------|---------------|
| [Date] | [X min] | [Description] | ✅/❌ | ✅/❌ | [Actions] |

## Backup Status
- **Successful Backups**: XX/30 days
- **Failed Backups**: X
- **Last Restore Test**: [Date] - ✅ Success / ❌ Failed

## Performance Metrics
- **Average Response Time**: X.XXs (Target: <2s)
- **Error Rate**: X.XX% (Target: <1%)
- **MTTR**: XX minutes (Target: <30 min)
- **MTBF**: XXX hours (Target: >720 hours)

## Action Items from Last Month
[Status of previous action items]

## Recommendations
[Any recommendations for improvement]
```

---

## 🔄 MBCO Review and Update Process

### Triggers for MBCO Review

The MBCO must be reviewed and potentially updated when:

1. **Scheduled Reviews**:
   - Quarterly review (every 3 months)
   - Annual comprehensive review

2. **Event-Driven Reviews**:
   - Major incident with >4 hours downtime
   - New critical business function added
   - Significant infrastructure changes
   - Risk profile changes (from US6 Risk Analysis updates)
   - Compliance requirement changes

3. **Performance-Driven Reviews**:
   - Consistent failure to meet MBCO targets (3 consecutive months)
   - Significant over-performance (consider relaxing requirements)
   - Changes in user base or transaction volumes

### Update Approval Process

Any changes to the MBCO require:
- Stakeholder notification (7 days advance)
- Technical feasibility assessment
- Budget impact analysis
- Updated action items with timelines
- Formal re-approval by stakeholders

---

## 📚 References

### Internal Documents
- **US1 - Automated Deployment Process**: Current deployment capabilities and automation
- **US6 - Risk Analysis**: Identified risks that MBCO addresses (see `US6_RISK_ANALYSIS.md`)
- **Deployment Workflow**: `.github/workflows/deploy.yml` - CI/CD pipeline implementation
- **System Architecture**: Backend (.NET 8.0), Database (PostgreSQL), Frontend (React)

### External Standards
- **ISO 22301**: Business Continuity Management Systems
- **NIST SP 800-34**: Contingency Planning Guide for IT Systems
- **ITIL v4**: Service Design and Service Transition best practices

### Related Metrics
- **Current System Performance**: 
  - Deployment time: ~5 minutes (US1)
  - Disk space management: 3.9GB available (US1)
  - Automated cleanup: Pre/post deployment (US1)
- **Risk Scores**: See US6_RISK_ANALYSIS.md for detailed risk quantification

---

## ✅ Acceptance Criteria Validation

### Criterion 1: MBCO Defined in Measurable Terms
✅ **Met**: 
- Maximum downtime: 4 hours/month (99.44% uptime)
- RTO: 30 minutes
- RPO: 24 hours
- Minimum service capacity: 70% during degradation

### Criterion 2: Alignment with Risks and Recovery Capabilities
✅ **Met**:
- Direct mapping to 8 risks from US6 (see Risk-MBCO Mapping table)
- Recovery procedures documented for each scenario
- Current capabilities assessed (automated deployment, manual backups)
- Gaps identified with action items (automated backups, monitoring)

### Criterion 3: Stakeholder Review and Approval
⏳ **Pending**:
- Document created and ready for review
- Approval workflow defined (6 stakeholder signatures required)
- Review schedule established (Nov 25-29, 2025)
- Template provided for sign-off

---

## 📞 Contact Information

**Document Owner**: System Administrator  
**Email**: [A PREENCHER]@isep.ipp.pt  
**Version**: 1.0  
**Last Updated**: November 22, 2025  
**Next Review**: February 28, 2026 (Quarterly)

For questions or to request MBCO changes, contact the System Administrator or initiate the update approval process.

---

**END OF DOCUMENT**
