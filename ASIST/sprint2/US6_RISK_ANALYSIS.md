# 🛡️ Risk Analysis - Port Management System

**US 2.2.14**: Risk Identification and Quantification  
**Role**: System Administrator  
**Date**: November 21, 2025  
**Version**: 1.0

---

## 📊 Risk Assessment Matrix

### Likelihood Scale
- **5 - Very High**: Almost certain to occur (>80%)
- **4 - High**: Likely to occur (60-80%)
- **3 - Medium**: May occur (40-60%)
- **2 - Low**: Unlikely to occur (20-40%)
- **1 - Very Low**: Rare occurrence (<20%)

### Impact Scale
- **5 - Critical**: Complete system failure, data loss, major security breach
- **4 - High**: Significant disruption, data corruption, security vulnerability
- **3 - Medium**: Moderate disruption, temporary service degradation
- **2 - Low**: Minor inconvenience, easily recoverable
- **1 - Very Low**: Negligible impact

### Risk Score = Likelihood × Impact
- **20-25**: Critical Risk (Immediate action required)
- **15-19**: High Risk (Urgent attention needed)
- **10-14**: Medium Risk (Action plan required)
- **5-9**: Low Risk (Monitor)
- **1-4**: Very Low Risk (Accept)

---

## 🔴 Technical Risks

### T1. Database Connection Failure

**Category**: Technical  
**Description**: PostgreSQL database becomes unavailable due to network issues, server downtime, or misconfiguration.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 3 (Medium) |
| **Impact** | 5 (Critical) |
| **Risk Score** | **15 (High)** |
| **Current Controls** | Connection retry logic (5 attempts, 30s delay) |

**Mitigation Strategies**:
1. **Primary**: Implement database connection pooling with health checks
   ```csharp
   // Already implemented in Startup.cs
   services.AddDbContext<PortManagementDbContext>(options =>
       options.UseNpgsql(connectionString, npgsqlOptions =>
           npgsqlOptions.EnableRetryOnFailure(
               maxRetryCount: 5,
               maxRetryDelay: TimeSpan.FromSeconds(30),
               errorCodesToAdd: null
           )
       )
   );
   ```

2. **Secondary**: Set up database monitoring with alerts
   - Monitor connection pool exhaustion
   - Alert on connection timeout spikes
   - Track query execution time

3. **Tertiary**: Document database failover procedures
   - Backup connection string to secondary database
   - Manual failover steps
   - Recovery time objective (RTO): 15 minutes

**Residual Risk**: **6 (Low)** - Likelihood reduced to 2  
**Owner**: DevOps Team  
**Review Date**: Monthly

---

### T2. API Authentication Service Downtime (Auth0)

**Category**: Technical  
**Description**: Auth0 service becomes unavailable, preventing user authentication and authorization.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 2 (Low) |
| **Impact** | 4 (High) |
| **Risk Score** | **8 (Low)** |
| **Current Controls** | Auth0 SLA (99.99% uptime) |

**Mitigation Strategies**:
1. **Primary**: Implement token caching with extended expiration
   ```csharp
   // Cache valid tokens for 1 hour
   services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
       .AddJwtBearer(options => {
           options.TokenValidationParameters = new TokenValidationParameters {
               ClockSkew = TimeSpan.FromMinutes(5),
               // Allow cached tokens during brief Auth0 outages
           };
       });
   ```

2. **Secondary**: Configure graceful degradation
   - Allow read-only operations without authentication during outage
   - Queue write operations for retry

3. **Tertiary**: Multi-provider authentication fallback (future)
   - Add Azure AD as secondary provider
   - Implement provider health checks

**Residual Risk**: **4 (Very Low)** - Impact reduced to 2  
**Owner**: Security Team  
**Review Date**: Quarterly

---

### T3. Migration Failure During Deployment

**Category**: Technical  
**Description**: Entity Framework migrations fail during automated deployment, causing database schema inconsistencies.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 3 (Medium) |
| **Impact** | 4 (High) |
| **Risk Score** | **12 (Medium)** |
| **Current Controls** | Automated rollback in pipeline |

**Mitigation Strategies**:
1. **Primary**: Enhanced migration validation in pipeline
   ```yaml
   # Already implemented in deploy.yml
   - name: Apply database migrations
     run: |
       dotnet ef database update --verbose
       # Captures detailed logs for troubleshooting
   ```

2. **Secondary**: Pre-deployment migration testing
   - Run migrations against staging database first
   - Validate schema with automated tests
   - Database backup before migration

3. **Tertiary**: Manual migration rollback procedure
   ```bash
   # Rollback to specific migration
   dotnet ef database update PreviousMigrationName
   ```

**Residual Risk**: **6 (Low)** - Likelihood reduced to 2  
**Owner**: Development Team  
**Review Date**: Before each major release

---

### T4. Port 5000 Conflict / Process Zombie

**Category**: Technical  
**Description**: Orphaned dotnet processes prevent new deployment from binding to port 5000.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 4 (High) |
| **Impact** | 3 (Medium) |
| **Risk Score** | **12 (Medium)** |
| **Current Controls** | Pipeline kills all dotnet processes before deploy |

**Mitigation Strategies**:
1. **Primary**: Aggressive process cleanup in deployment
   ```bash
   # Implemented in deploy.yml
   sudo systemctl stop portmanagement-api.service
   sudo pkill -9 -f "dotnet.*DDDNetCore"
   sudo fuser -k 5000/tcp  # Force kill if still in use
   ```

2. **Secondary**: Systemd service configuration improvements
   ```ini
   [Service]
   Type=exec  # Changed from notify to prevent zombie issues
   KillMode=mixed
   KillSignal=SIGTERM
   TimeoutStopSec=10
   ```

3. **Tertiary**: Monitoring and alerting
   - Alert when port 5000 is occupied by non-systemd process
   - Automated health check with auto-restart

**Residual Risk**: **4 (Very Low)** - Likelihood reduced to 1  
**Owner**: DevOps Team  
**Review Date**: Monthly

---

### T5. Insufficient VM Resources (Memory/CPU)

**Category**: Technical  
**Description**: VM runs out of memory or CPU, causing application slowdown or crashes.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 3 (Medium) |
| **Impact** | 4 (High) |
| **Risk Score** | **12 (Medium)** |
| **Current Controls** | None currently |

**Mitigation Strategies**:
1. **Primary**: Implement resource monitoring
   ```bash
   # Set up system monitoring
   sudo apt install prometheus-node-exporter
   # Configure alerts for:
   # - Memory usage > 80%
   # - CPU usage > 90% for >5 minutes
   # - Disk usage > 85%
   ```

2. **Secondary**: Configure application limits
   ```ini
   [Service]
   MemoryLimit=2G
   CPUQuota=150%
   ```

3. **Tertiary**: Implement horizontal scaling (future)
   - Deploy multiple instances behind load balancer
   - Auto-scaling based on metrics

**Residual Risk**: **9 (Low)** - Impact reduced to 3  
**Owner**: Infrastructure Team  
**Review Date**: Monthly

---

## 🔒 Security Risks

### S1. SQL Injection via EF Core

**Category**: Security  
**Description**: Malicious user attempts SQL injection through API endpoints.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 2 (Low) |
| **Impact** | 5 (Critical) |
| **Risk Score** | **10 (Medium)** |
| **Current Controls** | Entity Framework parameterized queries |

**Mitigation Strategies**:
1. **Primary**: Use EF Core LINQ queries (already implemented)
   ```csharp
   // EF automatically parameterizes queries
   var vessels = await _context.Vessels
       .Where(v => v.Name == userInput)  // Safe - parameterized
       .ToListAsync();
   ```

2. **Secondary**: Input validation and sanitization
   - Validate all user inputs with Data Annotations
   - Implement request size limits
   - Use strongly-typed DTOs

3. **Tertiary**: Security scanning in pipeline
   - Add SAST tool (e.g., SonarQube, Snyk)
   - Automated dependency vulnerability scanning
   - Regular penetration testing

**Residual Risk**: **4 (Very Low)** - Likelihood reduced to 1  
**Owner**: Security Team  
**Review Date**: Quarterly

---

### S2. Exposed Database Credentials

**Category**: Security  
**Description**: Database credentials stored in appsettings.json could be exposed through repository or logs.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 3 (Medium) |
| **Impact** | 5 (Critical) |
| **Risk Score** | **15 (High)** |
| **Current Controls** | .gitignore excludes appsettings.Production.json |

**Mitigation Strategies**:
1. **Primary**: Move credentials to environment variables
   ```ini
   # systemd service file
   [Service]
   Environment="ConnectionStrings__DefaultConnection=Host=...;Password=..."
   ```

2. **Secondary**: Use secret management service
   - Azure Key Vault (future implementation)
   - HashiCorp Vault
   - Encrypted secrets in pipeline

3. **Tertiary**: Rotate credentials regularly
   - Change database password quarterly
   - Implement automated credential rotation
   - Audit access logs

**Residual Risk**: **6 (Low)** - Likelihood reduced to 2  
**Owner**: Security Team  
**Review Date**: Immediately (High Priority)

---

### S3. CORS Misconfiguration (Allow All Origins)

**Category**: Security  
**Description**: Current CORS policy allows all origins (`"*"`), exposing API to unauthorized domains.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 5 (Very High) |
| **Impact** | 3 (Medium) |
| **Risk Score** | **15 (High)** |
| **Current Controls** | None (temporary development setting) |

**Mitigation Strategies**:
1. **Primary**: Restrict CORS to specific origins
   ```json
   "Cors": {
     "AllowedOrigins": [
       "https://portmanagement-frontend.dei.isep.ipp.pt",
       "https://localhost:3000"  // Dev only
     ]
   }
   ```

2. **Secondary**: Implement CORS preflight caching
   ```csharp
   services.AddCors(options => {
       options.AddPolicy("Production", builder => {
           builder.WithOrigins(allowedOrigins)
                  .AllowCredentials()
                  .SetPreflightMaxAge(TimeSpan.FromMinutes(10));
       });
   });
   ```

3. **Tertiary**: Add request origin logging
   - Log all CORS-rejected requests
   - Alert on suspicious patterns

**Residual Risk**: **3 (Very Low)** - Likelihood reduced to 1  
**Owner**: Security Team  
**Review Date**: Before frontend deployment (Critical)

---

### S4. Unauthorized Access to Admin Endpoints

**Category**: Security  
**Description**: Insufficient role-based access control could allow unauthorized users to access admin functions.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 2 (Low) |
| **Impact** | 5 (Critical) |
| **Risk Score** | **10 (Medium)** |
| **Current Controls** | `[Authorize(Roles = "...")]` attributes |

**Mitigation Strategies**:
1. **Primary**: Enforce strict role-based access control
   ```csharp
   // Already implemented
   [Authorize(Roles = "Administrator")]
   public class AdminController : ControllerBase { }
   ```

2. **Secondary**: Implement audit logging
   ```csharp
   // Log all admin actions
   _logger.LogWarning($"Admin action: {action} by {User.Identity.Name}");
   ```

3. **Tertiary**: Regular access reviews
   - Quarterly review of user roles
   - Remove inactive admin accounts
   - Implement principle of least privilege

**Residual Risk**: **4 (Very Low)** - Likelihood reduced to 1  
**Owner**: Security Team  
**Review Date**: Monthly

---

### S5. Dependency Vulnerabilities (NuGet Packages)

**Category**: Security  
**Description**: Third-party NuGet packages may contain known security vulnerabilities.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 4 (High) |
| **Impact** | 4 (High) |
| **Risk Score** | **16 (High)** |
| **Current Controls** | GitHub Dependabot alerts (2 moderate vulnerabilities detected) |

**Mitigation Strategies**:
1. **Primary**: Enable automated dependency updates
   ```yaml
   # .github/dependabot.yml
   version: 2
   updates:
     - package-ecosystem: "nuget"
       directory: "/"
       schedule:
         interval: "weekly"
       open-pull-requests-limit: 10
   ```

2. **Secondary**: Integrate vulnerability scanning in pipeline
   ```yaml
   - name: Security scan
     run: |
       dotnet list package --vulnerable --include-transitive
       dotnet list package --outdated
   ```

3. **Tertiary**: Establish update policy
   - Critical vulnerabilities: Patch within 24h
   - High vulnerabilities: Patch within 1 week
   - Medium/Low: Review monthly

**Residual Risk**: **8 (Low)** - Likelihood reduced to 2  
**Owner**: Development Team  
**Review Date**: Weekly

---

## ⚙️ Operational Risks

### O1. Deployment Pipeline Failure

**Category**: Operational  
**Description**: GitHub Actions pipeline fails, preventing deployments or causing incomplete deployments.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 3 (Medium) |
| **Impact** | 3 (Medium) |
| **Risk Score** | **9 (Low)** |
| **Current Controls** | Automated rollback on failure |

**Mitigation Strategies**:
1. **Primary**: Comprehensive error handling in pipeline
   ```yaml
   # Already implemented
   - name: Rollback on failure
     if: failure()
     run: |
       echo "Deployment failed, attempting rollback..."
       # Restore from backup
   ```

2. **Secondary**: Pipeline monitoring and notifications
   - Slack/Teams notifications on failure
   - Email alerts to DevOps team
   - Pipeline success rate dashboard

3. **Tertiary**: Manual deployment procedure
   - Documented step-by-step manual deployment
   - SSH access for emergency deployments
   - Tested quarterly

**Residual Risk**: **6 (Low)** - Impact reduced to 2  
**Owner**: DevOps Team  
**Review Date**: After each failed deployment

---

### O2. Data Loss During Migration

**Category**: Operational  
**Description**: Database migration error causes data loss or corruption.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 2 (Low) |
| **Impact** | 5 (Critical) |
| **Risk Score** | **10 (Medium)** |
| **Current Controls** | Deployment creates backup before migration |

**Mitigation Strategies**:
1. **Primary**: Automated pre-deployment backup
   ```bash
   # Implemented in deploy.yml
   sudo cp -r /var/www/portmanagement \
     /var/www/portmanagement.backup.$(date +%Y%m%d_%H%M%S)
   ```

2. **Secondary**: Database backup strategy
   - Daily automated PostgreSQL backups
   - Backup retention: 30 days
   - Test restore procedure monthly

3. **Tertiary**: Point-in-time recovery (future)
   - Enable PostgreSQL WAL archiving
   - Configure continuous archiving
   - Document recovery procedures

**Residual Risk**: **4 (Very Low)** - Likelihood reduced to 1  
**Owner**: Database Administrator  
**Review Date**: Monthly

---

### O3. Service Downtime During Deployment

**Category**: Operational  
**Description**: Deployments cause temporary service interruption affecting users.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 5 (Very High) |
| **Impact** | 2 (Low) |
| **Risk Score** | **10 (Medium)** |
| **Current Controls** | Deployment during off-peak hours (2 AM cron) |

**Mitigation Strategies**:
1. **Primary**: Schedule deployments during maintenance windows
   ```yaml
   # Already implemented
   schedule:
     - cron: "0 2 * * *"  # 2 AM daily
   ```

2. **Secondary**: Implement blue-green deployment (future)
   - Deploy to secondary instance
   - Switch traffic after health check
   - Zero-downtime deployments

3. **Tertiary**: Notify users of planned maintenance
   - Display maintenance banner 24h before
   - Send email notifications
   - Update status page

**Residual Risk**: **5 (Low)** - Likelihood maintained but acceptable  
**Owner**: Operations Team  
**Review Date**: Quarterly

---

### O4. Insufficient Monitoring/Observability

**Category**: Operational  
**Description**: Lack of comprehensive monitoring makes it difficult to detect and diagnose issues.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 5 (Very High) |
| **Impact** | 3 (Medium) |
| **Risk Score** | **15 (High)** |
| **Current Controls** | Systemd logs via journalctl |

**Mitigation Strategies**:
1. **Primary**: Implement centralized logging
   - Set up ELK stack (Elasticsearch, Logstash, Kibana)
   - Or use Azure Application Insights
   - Structured logging with correlation IDs

2. **Secondary**: Application Performance Monitoring (APM)
   ```csharp
   // Add health checks
   services.AddHealthChecks()
       .AddNpgSql(connectionString)
       .AddCheck<CustomHealthCheck>("custom");
   
   app.MapHealthChecks("/health");
   ```

3. **Tertiary**: Set up alerting thresholds
   - Error rate > 1%
   - Response time > 2s for P95
   - Database connection pool exhaustion
   - Memory usage > 80%

**Residual Risk**: **9 (Low)** - Likelihood reduced to 3, Impact reduced to 3  
**Owner**: Operations Team  
**Review Date**: Next sprint (High Priority)

---

### O5. Lack of Disaster Recovery Plan

**Category**: Operational  
**Description**: No documented disaster recovery procedures if VM or database is lost.

| Attribute | Value |
|-----------|-------|
| **Likelihood** | 1 (Very Low) |
| **Impact** | 5 (Critical) |
| **Risk Score** | **5 (Low)** |
| **Current Controls** | Git repository backup, automated deployment |

**Mitigation Strategies**:
1. **Primary**: Document disaster recovery procedures
   - VM restoration from backup/snapshot
   - Database restoration from backup
   - Application redeployment via pipeline
   - RTO: 4 hours, RPO: 24 hours

2. **Secondary**: Regular DR testing
   - Quarterly DR drill
   - Restore to test environment
   - Validate all procedures

3. **Tertiary**: Geographic redundancy (future)
   - Multi-region deployment
   - Database replication
   - CDN for static assets

**Residual Risk**: **5 (Low)** - Impact mitigated through documentation  
**Owner**: Infrastructure Team  
**Review Date**: Quarterly

---

## 📋 Risk Summary Dashboard

### By Category

| Category | Critical | High | Medium | Low | Very Low |
|----------|----------|------|--------|-----|----------|
| **Technical** | 0 | 1 | 3 | 1 | 0 |
| **Security** | 0 | 3 | 2 | 0 | 0 |
| **Operational** | 0 | 1 | 3 | 1 | 0 |
| **TOTAL** | **0** | **5** | **8** | **2** | **0** |

### Top 5 Risks (Before Mitigation)

1. **S2 - Exposed Database Credentials**: 15 (High)
2. **S3 - CORS Misconfiguration**: 15 (High)
3. **T1 - Database Connection Failure**: 15 (High)
4. **O4 - Insufficient Monitoring**: 15 (High)
5. **S5 - Dependency Vulnerabilities**: 16 (High)

### Top 5 Residual Risks (After Mitigation)

1. **O4 - Insufficient Monitoring**: 9 (Low)
2. **T3 - Migration Failure**: 6 (Low)
3. **T1 - Database Connection Failure**: 6 (Low)
4. **S2 - Exposed Credentials**: 6 (Low)
5. **O1 - Pipeline Failure**: 6 (Low)

---

## 🎯 Action Plan (Prioritized)

### Immediate (Within 1 Week)
1. ✅ **T4** - Implement process cleanup in deployment (DONE)
2. 🔴 **S2** - Move database credentials to environment variables
3. 🔴 **S3** - Restrict CORS to specific origins before frontend deployment
4. 🔴 **S5** - Enable Dependabot and fix existing vulnerabilities

### Short-term (Within 1 Month)
5. 🟡 **O4** - Set up centralized logging and monitoring
6. 🟡 **T5** - Implement resource monitoring and alerts
7. 🟡 **O2** - Establish automated database backup strategy
8. 🟡 **S1** - Add security scanning to pipeline

### Medium-term (Within 3 Months)
9. 🟢 **T2** - Implement token caching and graceful degradation
10. 🟢 **O3** - Plan blue-green deployment strategy
11. 🟢 **O5** - Document and test disaster recovery procedures
12. 🟢 **S4** - Implement comprehensive audit logging

---

## 📝 Review and Updates

**Next Review**: December 21, 2025  
**Review Frequency**: Monthly for High risks, Quarterly for Medium/Low risks  
**Document Owner**: System Administrator  
**Approval**: Project Manager, Security Officer

### Change Log

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-11-21 | 1.0 | Initial risk analysis | System Admin |

---

**Note**: This risk analysis is a living document and should be updated whenever:
- New risks are identified
- Mitigation strategies are implemented
- Risk likelihood or impact changes
- New system components are added
- Security vulnerabilities are discovered
