using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Resources;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.PrivacyPolicies;
using Xunit.Sdk;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Infrastructure
{
    public class Bootstrap
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<Bootstrap> _logger;

        private List<Guid> createdVesselTypeIds = new List<Guid>();
        private List<Guid> createdStorageAreaIds = new List<Guid>();
        private List<Guid> createdDockIds = new List<Guid>();
        private List<string> createdQualificationIds = new List<string>();
        private List<string> createdResourceIds = new List<string>();
        private List<string> createdStaffMemberIds = new List<string>();
        private List<Guid> createdShippingAgentOrganizationIds = new List<Guid>();
        private List<Guid> createdShippingAgentRepresentativeIds = new List<Guid>();
        private List<Guid> createdVesselIds = new List<Guid>();
        private List<Guid> createdVesselVisitIds = new List<Guid>();

        public Bootstrap(IServiceProvider serviceProvider, ILogger<Bootstrap> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        public async Task SeedAsync()
        {
            try
            {
                _logger.LogInformation("Starting database seeding...");

                using (var scope = _serviceProvider.CreateScope())
                {
                    // Seed users first (no dependencies)
                    await SeedUsers(scope);
                    
                    // Seed privacy policy
                    await SeedPrivacyPolicy(scope);
                    
                    // Seed in order of dependencies
                    await SeedVesselTypes(scope);
                    await SeedStorageAreas(scope);
                    await SeedDocks(scope);
                    await SeedQualifications(scope);
                    await SeedResources(scope);
                    await SeedShippingAgentOrganizations(scope);
                    await SeedShippingAgentRepresentatives(scope);
                    await SeedStaffMembers(scope);
                    await SeedVessels(scope);
                    await SeedVesselVisits(scope);
                }

                _logger.LogInformation("Database seeding completed successfully!");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred during database seeding");
                throw;
            }
        }

        private async Task SeedVesselTypes(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<VesselTypeService>();

            _logger.LogInformation("Seeding VesselTypes...");

            var vesselTypes = new List<CreatingVesselTypeDto>
            {
                new CreatingVesselTypeDto(
                    "Container Ship",
                    "Large cargo vessel designed for transporting containers",
                    20000.0,
                    new OperationalConstraints(22, 18, 8)
                ),
                new CreatingVesselTypeDto(
                    "Bulk Carrier",
                    "Vessel designed for transporting bulk cargo",
                    15000.0,
                    new OperationalConstraints(20, 15, 6)
                ),
                new CreatingVesselTypeDto(
                    "Tanker",
                    "Vessel designed for transporting liquid cargo",
                    12000.0,
                    new OperationalConstraints(15, 12, 5)
                )
            };

            foreach (var vesselType in vesselTypes)
            {
                try
                {
                    createdVesselTypeIds.Add((await service.AddAsync(vesselType)).Id);
                    _logger.LogInformation($"Added VesselType: {vesselType.VesselTypeName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"VesselType {vesselType.VesselTypeName} might already exist: {ex.Message}");
                    // Try to get the existing VesselType ID
                    var existingTypes = await service.GetAllAsync();
                    var existing = existingTypes.FirstOrDefault(vt => vt.VesselTypeName == vesselType.VesselTypeName);
                    if (existing != null)
                    {
                        createdVesselTypeIds.Add(existing.Id);
                        _logger.LogInformation($"Retrieved existing VesselType ID: {existing.Id}");
                    }
                }
            }
        }
        
        private async Task SeedPrivacyPolicy(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<PrivacyPolicyService>();

            _logger.LogInformation("Seeding Privacy Policy...");

            // Check if active policy already exists
            var existingPolicy = await service.GetCurrentPolicyAsync();
            
            if (existingPolicy == null)
            {
                _logger.LogInformation("Creating initial privacy policy v1.0...");
                
                var policyDto = new CreatePrivacyPolicyDto
                {
                    Version = "1.0",
                    Content = @"# Privacy Policy - Port Management System

## 1. Introduction

This Privacy Policy explains how the Port Management System collects, uses, stores, and protects personal data in accordance with the **General Data Protection Regulation (GDPR)** - Regulation (EU) 2016/679.

**Data Controller:** Port Authority  
**Contact:** Your Port Authority administrator or Data Protection Officer

---

## 2. Personal Data We Collect (GDPR Article 13 & 14)

### 2.1 Data Collected Directly from System Users

When you register or use the Port Management System, we collect:

- **Identity Data:** Full name, email address, user ID
- **Authentication Data:** External Identity Provider user ID (Auth0, Google, Microsoft, Facebook), encrypted credentials
- **Role & Permission Data:** System roles (Administrator, Port Operations Supervisor, Logistics Operator, etc.)
- **Staff Operational Data** (for operational personnel):
  - Employee number (número mecanográfico)
  - Professional qualifications and certifications (e.g., STS crane operator, truck driver licenses)
  - Weekly availability windows and shift schedules for operational planning
- **Activity Logs:** 
  - Login timestamps (successful and failed login attempts)
  - Actions performed within the system
  - Pages accessed and user interactions
  - All significant system interactions for audit and diagnostic purposes
- **Technical Data:** IP address, browser type, device information, session information
- **Communication Data:** Messages, notifications, system feedback

**Legal Basis:** Performance of contract, legitimate interests (system security and functionality), legal obligation (qualification verification for safety operations)

**Source:** Directly from you during registration and system use, or from your employer (HR department) for staff operational data

### 2.2 Data About Non-User Individuals (GDPR Article 14)

The system also processes personal data about individuals who are **not registered users**, including:

#### Vessel Crew Members

**Data Minimization Principle Applied:**

- **For Normal Vessel Visits:**
  - **Data Collected:** Captain's name, total number of crew members
  - **Limited Processing:** Only aggregate crew count is recorded for operational planning
  
- **For Vessels Carrying Hazardous Materials (HAZMAT):**
  - **Additional Data Required:** Full name, date of birth, nationality, passport/ID number, crew position, embarkation/disembarkation dates
  - **Safety Officers:** Specific identification of designated safety officers responsible for hazardous cargo
  - **Purpose:** Enhanced safety protocols, emergency response coordination, ISPS Code compliance

**Source:** Vessel operators, shipping agents, vessel manifests  
**Legal Basis:** Legal obligation (IMO conventions, ISPS Code, maritime safety regulations), legitimate interests (port safety and security)  
**Retention:** Crew data is retained for **7 years** after the vessel visit for regulatory compliance

#### Shipping Agent Representatives
- **Data Collected:** Name, citizen card/ID number, nationality, email, phone number, company affiliation
- **Authorization Documents:** Credentials and authorization documents submitted to Port Authority to validate authority to represent specific vessels
- **Source:** Shipping agent organizations, port authority registration systems
- **Purpose:** Verification of legal authority to act on behalf of vessels, operational coordination
- **Legal Basis:** Legal obligation (port authority regulations), contract performance
- **Retention:** Active during authorization period, archived for **5 years** after authorization expires

#### Other Third-Party Contacts
- **Data Collected:** Name, email, phone number, company affiliation
- **Source:** Vessel operators, logistics companies, service providers
- **Purpose:** Communication regarding vessel operations, cargo handling, port services
- **Legal Basis:** Legitimate interests (business operations and service delivery)

---

## 3. How We Use Your Personal Data

We process your personal data for the following purposes:

### 3.1 For System Users
- **Account Management:** Creating and managing user accounts
- **Access Control:** Verifying identity and managing role-based permissions
- **System Operations:** Providing port management services (vessel scheduling, cargo tracking, etc.)
- **Security & Fraud Prevention:** Monitoring system access, detecting unauthorized activities
- **Legal Compliance:** Meeting regulatory and legal obligations
- **System Improvement:** Analyzing usage patterns to enhance functionality

### 3.2 For Non-User Data Subjects
- **Maritime Compliance:** Meeting ISPS Code, IMO regulations, customs requirements
- **Port Operations:** Coordinating vessel arrivals, departures, and cargo operations
- **Safety & Security:** Emergency response, security screening, incident management
- **Record Keeping:** Maintaining audit trails as required by law

**Automated Decision-Making:** We do not use personal data for automated decision-making or profiling.

---

## 4. Data Sharing and Recipients

Your personal data may be shared with:

- **Port Authority Personnel:** Staff members with appropriate roles and permissions
- **Maritime Authorities:** Customs, coast guard, immigration, security agencies (when legally required)
- **Vessel Operators & Agents:** For operational coordination (limited to necessary data)
- **IT Service Providers:** 
  - Cloud hosting providers (disaster recovery and business continuity)
  - External Identity and Access Management (IAM) providers: Auth0, Google, Microsoft, Facebook
  - All providers operate under data processing agreements compliant with GDPR Article 28
- **Legal Authorities:** When required by law, court order, or to protect legal rights

**International Transfers:** Data may be transferred to third countries (e.g., USA for IAM providers) under Standard Contractual Clauses (GDPR Article 46) or other appropriate safeguards.

We do **not** sell, rent, or share your data with third parties for marketing purposes.

---

## 5. Data Retention Periods

| Data Type | Retention Period | Legal Basis |
|-----------|------------------|-------------|
| User Accounts (Active) | Duration of employment/contract | Contract performance |
| User Accounts (Inactive) | 3 years after last login | Legitimate interests |
| Activity Logs | 2 years | Security and audit requirements |
| Vessel Crew Data (Normal Visits) | 7 years after vessel departure | Maritime regulations |
| Vessel Crew Data (HAZMAT Visits) | 10 years after vessel departure | Enhanced maritime safety regulations |
| Vessel Visit Records | 10 years | Legal obligation |
| Shipping Agent Authorizations | 5 years after expiration | Port authority regulations |
| Privacy Policy Acceptance | Indefinitely | GDPR compliance evidence |
| System Audit Logs | 2 years | Security and compliance requirements |

After retention periods expire, data is securely deleted or anonymized.

---

## 6. Your Rights Under GDPR

You have the following rights regarding your personal data:

### 6.1 Right of Access (Article 15)
Request a copy of all personal data we hold about you.

### 6.2 Right to Rectification (Article 16)
Request correction of inaccurate or incomplete data.

### 6.3 Right to Erasure / ""Right to be Forgotten"" (Article 17)
Request deletion of your data when:
- No longer necessary for the purpose collected
- You withdraw consent (where consent was the legal basis)
- You object to processing and there are no overriding legitimate grounds
- Data was unlawfully processed

**Note:** This right may be limited by legal obligations (e.g., regulatory retention requirements).

### 6.4 Right to Restriction of Processing (Article 18)
Request temporary suspension of data processing in certain circumstances.

### 6.5 Right to Data Portability (Article 20)
Receive your data in a structured, commonly used, machine-readable format.

### 6.6 Right to Object (Article 21)
Object to data processing based on legitimate interests or direct marketing.

### 6.7 Right to Withdraw Consent
Where processing is based on consent, you may withdraw it at any time.

### 6.8 Right to Lodge a Complaint
You have the right to lodge a complaint with your local supervisory authority (Data Protection Authority).

### 6.9 How to Exercise Your Rights

**For System Users (Registered Accounts):**
- Log in to your account and navigate to **Privacy & Data Rights**
- Use the self-service portal to:
  - Request access to your personal data (download in JSON/CSV/XML format)
  - Request rectification of specific fields (email, name, etc.)
  - Request erasure of specific data fields (name, system usage statistics)
- Your request will be reviewed by an administrator and processed within **30 days** (as required by GDPR Article 12)

**For Non-System Users (No Account):**
If your personal data may have been collected through other channels (e.g., visitor logs, contact forms, business correspondence), you can exercise your GDPR rights by:

1. **Email Request:** Send an email to the Port Authority Data Protection Officer:
   - **Email:** dpo@portauthority.com
   - **Subject:** GDPR Data Rights Request
   - **Include:**
     - Your full name
     - Contact details (email, phone)
     - Description of your relationship with the Port Authority
     - Specific right you wish to exercise (access, rectification, erasure, etc.)
     - Any relevant dates or reference numbers

2. **Written Request:** Send a signed letter to:
   - **Data Protection Officer**
   - **Port Authority Headquarters**
   - [Port Address]
   - [City, Postal Code]

3. **In-Person Request:** Visit the Port Authority administration office during business hours

**Identity Verification:** For security purposes, we may request proof of identity before processing your request.

**Response Time:** We will respond to your request within **30 days** (extendable to 60 days for complex requests, with explanation).

**Free of Charge:** Exercising your rights is generally free, unless requests are manifestly unfounded, excessive, or repetitive.

**To Exercise Your Rights:** Contact your system administrator or the Port Authority Data Protection Officer using the methods described above.

---

## 7. Data Security Measures
 (encrypted storage)
- **Access Controls:** 
  - Role-based permissions with principle of least privilege
  - Multi-factor authentication for user access
  - Certificate-based authentication for administrative infrastructure access (no passwords for admin access)
- **Audit Trails:** 
  - Comprehensive logging of all data access and modifications
  - Recording of successful and failed login attempts
  - Traceability of all significant user interactions for compliance and forensic analysis
- **Business Continuity:**
  - Automated cloud backups for disaster recovery
  - Geographic redundancy for critical data
  - Tested recovery procedures to ensure data availability
- **Regular Security Reviews:** Vulnerability assessments, penetration testing, security audits
- **Staff Training:** GDPR and datand similar technologies for:
- **Session Management:** Maintaining your login session across pages
- **Authentication:** Verifying your identity via external IAM providers (Auth0, Google, Microsoft, Facebook)
- **Security:** Protecting against CSRF (Cross-Site Request Forgery) attacks and session hijacking
- **Language Preferences:** Storing your selected interface language (Portuguese/English)

**Strictly Necessary Cookies Only:** We do **not** use cookies for advertising, marketing, or third-party tracking purposes.

**Cookie Consent:** As these cookies are essential for the functioning of the system, they do not require explicit consent under the ePrivacy Directive
---

## 8. Cookies and Tracking Technologies

The system uses essential cookies for:
- **Session Management:** Maintaining your login session
- **Authentication:** Verifying your identity via Auth0
- **Security:** Protecting against CSRF attacks

We do **not** use cookies for a (GDPR, ePrivacy, maritime regulations)
- New system features that affect data processing
- Improvements to data protection practices

When we make **significant changes**, you will be notified upon your next login and **required to accept the updated policy** before continuing to use the system.

**Version Control and Traceability:**
- All versions are tracked with version numbers and effective dates
- Previous versions are archived and remain accessible for audit purposes
- Acceptance records are maintained indefinitely to demonstrate GDPR compliance

**Language Availability:** This Privacy Policy is available in **Portuguese** and **English** to ensure clarity and accessibility for all data subjects in the international port environmentnot knowingly collect data from children.

---

## 10. Changes to This Privacy Policy

We may update this Privacy Policy to reflect:
- Changes in legal requirements
- New system features
- Improvements to data protection practices

When we make **significant changes**, you will be notified upon your next login and **required to accept the updated policy** before continuing to use the system.

**Version Control:** All previous versions are archived and accessible through the system.

---

## 11. Contact Information

**Data Protection Officer (DPO):**
- **Name:** Port Authority Data Protection Officer
- **Email:** dpo@portauthority.com
- **Phone:** +351 XXX XXX XXX
- **Address:** Port Authority Headquarters, [Port Address], [City, Postal Code]

**For GDPR Rights Requests:**
- **System Users:** Use the ""Privacy & Data Rights"" portal in your account
- **Non-System Users:** Contact the DPO via email (dpo@portauthority.com) or written letter

**For Technical Support:**
- **System Administrator:** Available through the Port Management System
- **Email:** support@portauthority.com

**Supervisory Authority:**
- **Portuguese Data Protection Authority (CNPD)**
- **Website:** www.cnpd.pt
- **Email:** geral@cnpd.pt
- **Phone:** +351 213 928 400

---

## 12. Legal Framework

This Privacy Policy complies with:
- **GDPR** (Regulation EU 2016/679)
- **ePrivacy Directive** (2002/58/EC)
- **Maritime Safety Regulations** (ISPS Code, IMO conventions)
- **National data protection laws** (as applicable)

---

**Effective Date:** " + DateTime.UtcNow.ToString("yyyy-MM-dd") + @"  
**Last Updated:** " + DateTime.UtcNow.ToString("yyyy-MM-dd") + @"  
**Version:** 1.0

---

**By using the Port Management System, you acknowledge that you have read, understood, and agree to this Privacy Policy.**",
                    EffectiveDate = DateTime.UtcNow
                };

                await service.CreatePolicyAsync(policyDto, "System");
                
                _logger.LogInformation("Privacy policy v1.0 created successfully");
            }
            else
            {
                _logger.LogInformation($"Active privacy policy already exists (v{existingPolicy.Version}), skipping...");
            }
        }

        private async Task SeedStorageAreas(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<StorageAreaService>();

            _logger.LogInformation("Seeding StorageAreas...");

            var storageAreas = new List<CreatingStorageAreaDto>
            {
                new CreatingStorageAreaDto(
                    "SA-CONTAINER-001",
                    5000.0,
                    1250.0,
                    "North Terminal Warehouse Storage",
                    StorageTypeEnum.Warehouse
                ),
                new CreatingStorageAreaDto(
                    "SA-BULK-002",
                    8000.0,
                    2000.0,
                    "South Terminal Yard Storage",
                    StorageTypeEnum.Yard
                ),
                new CreatingStorageAreaDto(
                    "SA-REEFER-003",
                    2500.0,
                    800.0,
                    "East Terminal Warehouse Storage",
                    StorageTypeEnum.Warehouse
                )
            };

            foreach (var storageArea in storageAreas)
            {
                try
                {
                    createdStorageAreaIds.Add((await service.AddAsync(storageArea)).Id);
                    _logger.LogInformation($"Added StorageArea: {storageArea.AreaId}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"StorageArea {storageArea.AreaId} might already exist: {ex.Message}");
                }
            }
        }

        private async Task SeedDocks(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<DockService>();

            _logger.LogInformation("Seeding Docks...");

            var docks = new List<CreatingDockDto>
            {
                new CreatingDockDto(
                    "Dock Alpha-1",
                    "North Terminal Berth 1",
                    400.0,
                    18.0,
                    16.5,
                    new List<Guid>(), // Empty initially
                    new List<Guid>()  // Empty initially
                ),
                new CreatingDockDto(
                    "Dock Beta-2",
                    "East Terminal Container Berth",
                    350.0,
                    20.0,
                    18.0,
                    new List<Guid>(),
                    new List<Guid>()
                ),
                new CreatingDockDto(
                    "Dock Gamma-3",
                    "South Terminal Bulk Berth",
                    300.0,
                    15.0,
                    14.0,
                    new List<Guid>(),
                    new List<Guid>()
                )
            };

            foreach (var dock in docks)
            {
                try
                {
                    createdDockIds.Add((await service.AddAsync(dock)).Id);
                    _logger.LogInformation($"Added Dock: {dock.DockName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"Dock {dock.DockName} might already exist: {ex.Message}");
                }
            }
        }

        private async Task SeedQualifications(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<QualificationService>();

            _logger.LogInformation("Seeding Qualifications...");

            var qualifications = new List<CreatingQualificationDto>
            {
                new CreatingQualificationDto("Q-CERT-001", "Container Handling Certification"),
                new CreatingQualificationDto("Q-SAFETY-002", "Workplace Safety Training"),
                new CreatingQualificationDto("Q-CRANE-003", "Crane Operation License")
            };

            foreach (var qualification in qualifications)
            {
                try
                {
                    string code = (await service.AddAsync(qualification)).Code;
                    createdQualificationIds.Add(code);
                    _logger.LogInformation($"Added Qualification: {qualification.Name}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"Qualification {qualification.Name} might already exist: {ex.Message}");
                }
            }
        }

        private static async Task SeedResources(IServiceScope scope)
    {
        var resourceService = scope.ServiceProvider.GetRequiredService<ResourceService>();
        var qualificationService = scope.ServiceProvider.GetRequiredService<QualificationService>();
        var dockService = scope.ServiceProvider.GetRequiredService<DockService>();
        
        Console.WriteLine("Seeding Resources...");

        // Get qualifications for assignment
        var allQualifications = await qualificationService.GetAllAsync();
        var qualificationsList = allQualifications.ToList();
        
    // Get docks for assignment to static resources
    var allDocks = await dockService.GetAllAsync();
    var docksList = allDocks.ToList();

    // Define resources to create
    var resourcesToCreate = new List<CreatingResourceDto>();

    // STS Cranes (Static - assigned to docks)
    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "STS-CRANE-01",
        Description = "Main Container Crane - Dock Alpha",
        IsMovable = false,
        StaticType = StaticResourceType.STS_Crane,
        MovableType = null,
        CraneContainersPerHour = 30,
        TruckContainersPerTrip = null,
        TruckAverageSpeedPerHour = null,
        SetupTimeSeconds = 1800, // 30 minutes
        AssignedDockId = docksList.Count > 0 ? docksList[0].Id.ToString() : null,
        RequiredQualificationCodes = qualificationsList.Take(2).Select(q => q.Code).ToList()
    });

    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "STS-CRANE-02",
        Description = "Secondary Container Crane - Dock Beta",
        IsMovable = false,
        StaticType = StaticResourceType.STS_Crane,
        MovableType = null,
        CraneContainersPerHour = 28,
        TruckContainersPerTrip = null,
        TruckAverageSpeedPerHour = null,
        SetupTimeSeconds = 2100, // 35 minutes
        AssignedDockId = docksList.Count > 1 ? docksList[1].Id.ToString() : null,
        RequiredQualificationCodes = qualificationsList.Take(2).Select(q => q.Code).ToList()
    });

    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "STS-CRANE-03",
        Description = "Heavy-Duty Container Crane - Dock Gamma",
        IsMovable = false,
        StaticType = StaticResourceType.STS_Crane,
        MovableType = null,
        CraneContainersPerHour = 35,
        TruckContainersPerTrip = null,
        TruckAverageSpeedPerHour = null,
        SetupTimeSeconds = 1500, // 25 minutes
        AssignedDockId = docksList.Count > 2 ? docksList[2].Id.ToString() : null,
        RequiredQualificationCodes = qualificationsList.Take(1).Select(q => q.Code).ToList()
    });

    // Yard Cranes (Mobile - no dock assignment)
    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "YC-MOBILE-01",
        Description = "Yard Crane - Container Stacking Unit A",
        IsMovable = true,
        StaticType = null,
        MovableType = MovableResourceType.YardCrane,
        CraneContainersPerHour = 20,
        TruckContainersPerTrip = null,
        TruckAverageSpeedPerHour = null,
        SetupTimeSeconds = 600, // 10 minutes
        AssignedDockId = null,
        RequiredQualificationCodes = qualificationsList.Skip(1).Take(1).Select(q => q.Code).ToList()
    });

    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "YC-MOBILE-02",
        Description = "Yard Crane - Container Stacking Unit B",
        IsMovable = true,
        StaticType = null,
        MovableType = MovableResourceType.YardCrane,
        CraneContainersPerHour = 22,
        TruckContainersPerTrip = null,
        TruckAverageSpeedPerHour = null,
        SetupTimeSeconds = 660, // 11 minutes
        AssignedDockId = null,
        RequiredQualificationCodes = qualificationsList.Skip(1).Take(1).Select(q => q.Code).ToList()
    });

    // Trucks (Mobile - transport containers)
    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "TRUCK-T01",
        Description = "Heavy Transport Truck - Container Mover Alpha",
        IsMovable = true,
        StaticType = null,
        MovableType = MovableResourceType.Truck,
        CraneContainersPerHour = null,
        TruckContainersPerTrip = 2,
        TruckAverageSpeedPerHour = 40,
        SetupTimeSeconds = 300, // 5 minutes
        AssignedDockId = null,
        RequiredQualificationCodes = qualificationsList.Skip(2).Take(1).Select(q => q.Code).ToList()
    });

    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "TRUCK-T02",
        Description = "Standard Transport Truck - Container Mover Beta",
        IsMovable = true,
        StaticType = null,
        MovableType = MovableResourceType.Truck,
        CraneContainersPerHour = null,
        TruckContainersPerTrip = 1,
        TruckAverageSpeedPerHour = 50,
        SetupTimeSeconds = 240, // 4 minutes
        AssignedDockId = null,
        RequiredQualificationCodes = qualificationsList.Skip(2).Take(1).Select(q => q.Code).ToList()
    });

    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "TRUCK-T03",
        Description = "Express Transport Truck - Container Mover Gamma",
        IsMovable = true,
        StaticType = null,
        MovableType = MovableResourceType.Truck,
        CraneContainersPerHour = null,
        TruckContainersPerTrip = 2,
        TruckAverageSpeedPerHour = 60,
        SetupTimeSeconds = 180, // 3 minutes
        AssignedDockId = null,
        RequiredQualificationCodes = new List<string>() // No qualifications required
    });

    resourcesToCreate.Add(new CreatingResourceDto
    {
        Code = "TRUCK-T04",
        Description = "Multi-Purpose Transport Truck - Container Mover Delta",
        IsMovable = true,
        StaticType = null,
        MovableType = MovableResourceType.Truck,
        CraneContainersPerHour = null,
        TruckContainersPerTrip = 3,
        TruckAverageSpeedPerHour = 35,
        SetupTimeSeconds = 360, // 6 minutes
        AssignedDockId = null,
        RequiredQualificationCodes = qualificationsList.Take(1).Select(q => q.Code).ToList()
    });

    foreach (var dto in resourcesToCreate)
    {
        try
        {
            var result = await resourceService.AddAsync(dto);
            Console.WriteLine($"✅ Created resource: {result.Code} - {result.Description}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️ Resource {dto.Code} already exists or error: {ex.Message}");
        }
    }    Console.WriteLine("✅ Resources seeding completed!");
}

        private async Task SeedShippingAgentOrganizations(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<ShippingAgentOrganizationService>();

            _logger.LogInformation("Seeding ShippingAgentOrganizations...");

            var organizations = new List<CreatingShippingAgentOrganizationDto>
            {
                new CreatingShippingAgentOrganizationDto
                {
                    LegalName = "Atlantic Shipping, S.A.",
                    AlternativeName = "Atlantic Shipping",
                    Address = "Av. do Porto 100, Porto, Portugal",
                    TaxNumber = "ATL-PT-500001",
                    Representatives = new List<CreatingShippingAgentRepresentativeDto>
                    {
                        new CreatingShippingAgentRepresentativeDto(
                            "Maria Costa",
                            "PT12345678",
                            "Portugal",
                            "maria.costa@atlshipping.com",
                            "931111111"
                        )
                    }
                },
                new CreatingShippingAgentOrganizationDto
                {
                    LegalName = "Blue Ocean Logistics, Lda",
                    AlternativeName = "Blue Ocean Logistics",
                    Address = "Rua do Oceano 42, Lisboa, Portugal",
                    TaxNumber = "BOL-PT-500002",
                    Representatives = new List<CreatingShippingAgentRepresentativeDto>
                    {
                        new CreatingShippingAgentRepresentativeDto(
                            "Tiago Silva",
                            "PT87654321",
                            "Portugal",
                            "tiago.silva@blueocean.com",
                            "932222222"
                        )
                    }
                }
            };

            foreach (var orgDto in organizations)
            {
                try
                {
                    var created = await service.CreateOrganizationAsync(orgDto);
                    createdShippingAgentOrganizationIds.Add(created.Id);

                    // Optionally capture representative IDs if needed elsewhere
                    foreach (var rep in created.Representatives)
                    {
                        if (Guid.TryParse(rep.Id, out var repGuid))
                        {
                            createdShippingAgentRepresentativeIds.Add(repGuid);
                        }
                    }

                    _logger.LogInformation($"Added ShippingAgentOrganization: {orgDto.LegalName} (Tax: {orgDto.TaxNumber})");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"ShippingAgentOrganization {orgDto.LegalName} might already exist: {ex.Message}");
                }
            }

            _logger.LogInformation("ShippingAgentOrganizations seeding completed");
        }

        private async Task SeedShippingAgentRepresentatives(IServiceScope scope)
        {
            var orgService = scope.ServiceProvider.GetRequiredService<ShippingAgentOrganizationService>();
            var repService = scope.ServiceProvider.GetRequiredService<ShippingAgentRepresentativeService>();

            _logger.LogInformation("Seeding ShippingAgentRepresentatives...");

            // Associate new reps with existing organizations to satisfy required OrganizationId
            if (createdShippingAgentOrganizationIds.Count == 0)
            {
                _logger.LogWarning("No ShippingAgentOrganizations created yet; skipping additional representative seeding.");
                return;
            }

            // Prepare two extra reps to attach to the first two orgs (if available)
            var extraReps = new List<(Guid orgId, CreatingShippingAgentRepresentativeDto rep)>
            {
                (createdShippingAgentOrganizationIds[0], new CreatingShippingAgentRepresentativeDto(
                    "Alice Smith",
                    "123456.CitizenID",
                    "Portugal",
                    "alice@shippingco.com",
                    "912345678"
                ))
            };

            if (createdShippingAgentOrganizationIds.Count > 1)
            {
                extraReps.Add((createdShippingAgentOrganizationIds[1], new CreatingShippingAgentRepresentativeDto(
                    "Josh Mount",
                    "234567.CitizenID",
                    "Portugal",
                    "josh@shippingco.com",
                    "914567890"
                )));
            }

            foreach (var (orgId, repDto) in extraReps)
            {
                try
                {
                    await orgService.AddRepresentativeAsync(new ShippingAgentOrganizationId(orgId), repDto);

                    // Refresh org and capture the newly added representative Id
                    var org = await orgService.GetByIdAsync(new ShippingAgentOrganizationId(orgId));
                    var added = org.Representatives
                        .FirstOrDefault(r => r.Email == repDto.Email && r.PhoneNumber == repDto.PhoneNumber);
                    if (added != null && Guid.TryParse(added.Id, out var repGuid))
                    {
                        createdShippingAgentRepresentativeIds.Add(repGuid);
                    }

                    _logger.LogInformation($"Added ShippingAgentRepresentative: {repDto.Name} to Org {org.LegalName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"ShippingAgentRepresentative {repDto.Name} might already exist or failed: {ex.Message}");
                }
            }
        }

        private async Task SeedStaffMembers(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<StaffMemberService>();

            _logger.LogInformation("Seeding StaffMembers...");

            var staffMembers = new List<CreatingStaffMemberDto>
            {
                // string shortName, string email, string phone, DayOfWeek startDay, DayOfWeek endDay, TimeSpan startHour, TimeSpan endHour, List<string> qualifications
                new CreatingStaffMemberDto(
                    "John Doe",
                    "john.doe@shippingco.com",
                    "912345678",
                    DayOfWeek.Monday,
                    DayOfWeek.Friday,
                    new TimeSpan(9, 0, 0),
                    new TimeSpan(17, 0, 0),
                    new List<string> { "Q-CERT-001", "Q-SAFETY-002" }
                ),

                new CreatingStaffMemberDto(
                    "Jane Smith",
                    "jane.smith@shippingco.com",
                    "987654321",
                    DayOfWeek.Monday,
                    DayOfWeek.Friday,
                    new TimeSpan(9, 0, 0),
                    new TimeSpan(17, 0, 0),
                    new List<string> { "Q-CRANE-003" }
                ),
            };

            foreach (var staffMember in staffMembers)
            {
                try
                {
                    string id = (await service.AddAsync(staffMember)).Id;
                    createdStaffMemberIds.Add(id);
                    _logger.LogInformation($"Added StaffMember: {staffMember.ShortName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"StaffMember {staffMember.ShortName} might already exist: {ex.Message}");
                }
            }

            _logger.LogInformation("StaffMembers seeding completed");
        }

        private async Task SeedVessels(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<VesselService>();

            _logger.LogInformation("Seeding Vessels...");

            var vessels = new List<CreatingVesselDto>
            {
                new CreatingVesselDto(
                    "V-001",
                    "1234567",
                    "Global Shipping Co.",
                    new VesselPersonnel("V-001_Captain", "Captain"),
                    new List<VesselPersonnel>
                    {
                        new VesselPersonnel("V-001_Crew1", "Deckhand"),
                        new VesselPersonnel("V-001_Crew2", "Engineer")
                    },
                    null,
                    createdVesselTypeIds[0]
                ),
                new CreatingVesselDto(
                    "V-002",
                    "9074729",
                    "FastShipping Co.",
                    new VesselPersonnel("V-002_Captain", "Captain"),
                    new List<VesselPersonnel>
                    {
                        new VesselPersonnel("V-002_Crew1", "Deckhand"),
                        new VesselPersonnel("V-002_Crew2", "Engineer")
                    },
                    null,
                    createdVesselTypeIds[1]
                ),
            };

            foreach (var vessel in vessels)
            {
                try
                {
                    createdVesselIds.Add((await service.AddAsync(vessel)).Id);
                    _logger.LogInformation($"Added Vessel: {vessel.VesselName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"Vessel {vessel.VesselName} might already exist: {ex.Message}");
                }
            }
        }

        private async Task SeedVesselVisits(IServiceScope scope)
        {
            var service = scope.ServiceProvider.GetRequiredService<VesselVisitService>();

            _logger.LogInformation("Seeding VesselVisits...");

            var vesselVisits = new List<CreatingVesselVisitDto>
        {
            new CreatingVesselVisitDto(
                "VV-2025-001",
                DateTime.UtcNow.AddDays(5),
                DateTime.UtcNow.AddDays(7),
                new CargoManifest(
                    new List<string> { GenerateValidContainerISO("MAEU"), GenerateValidContainerISO("CMAU") },
                    2,
                    false,
                    CargoTypeEnum.General
                ),
                new CargoManifest(
                    new List<string> { GenerateValidContainerISO("MSCU"), GenerateValidContainerISO("XTSU"), GenerateValidContainerISO("ZMTA") },
                    3,
                    true,
                    CargoTypeEnum.Hazardous
                ),
                createdVesselIds[0],
                new List<Guid>(),
                new List<Guid>(),
                createdShippingAgentRepresentativeIds[0].ToString()
            ),
            new CreatingVesselVisitDto(
                "VV-2025-002",
                DateTime.UtcNow.AddDays(10),
                DateTime.UtcNow.AddDays(12),
                new CargoManifest(
                    new List<string> { GenerateValidContainerISO("ABCD") },
                    1,
                    false,
                    CargoTypeEnum.Refrigerated
                ),
                null,
                createdVesselIds[1],
                new List<Guid>(),
                new List<Guid>(),
                createdShippingAgentRepresentativeIds[1].ToString()
            )
        };

            foreach (var vesselVisit in vesselVisits)
            {
                try
                {
                    createdVesselVisitIds.Add((await service.AddAsync(vesselVisit)).Id);
                    _logger.LogInformation($"Added Vessel Visit: {vesselVisit.VisitId}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"Vessel {vesselVisit.VisitId} might already exist: {ex.Message}");
                }
            }
        }

        private static string GenerateValidContainerISO(string prefix)
        {
            var random = new Random();
            string digits = "";
            for (int i = 0; i < 6; i++)
            {
                digits += random.Next(0, 10).ToString();
            }

            string base10 = prefix + digits;

            // check digit
            int sum = 0;
            for (int i = 0; i < 10; i++)
            {
                char c = base10[i];
                int value = char.IsLetter(c) ? GetLetterValue(c) : (c - '0');
                sum += value * (int)Math.Pow(2, i);
            }

            int checkDigit = (sum % 11) % 10;
            return base10 + checkDigit;
        }
        private static int GetLetterValue(char letter)
        {
            return letter switch
            {
                'A' => 10, 'B' => 12, 'C' => 13, 'D' => 14, 'E' => 15,
                'F' => 16, 'G' => 17, 'H' => 18, 'J' => 20, 'K' => 21,
                'L' => 23, 'M' => 24, 'N' => 25, 'P' => 27, 'R' => 29,
                'S' => 30, 'T' => 31, 'U' => 32, 'V' => 34, 'W' => 35,
                'X' => 36, 'Y' => 37, 'Z' => 38,
                _ => throw new ArgumentException($"Invalid letter '{letter}' in container ID")
            };
        }

        private async Task SeedUsers(IServiceScope scope)
        {
            var userService = scope.ServiceProvider.GetRequiredService<PortManagement.Domain.Users.UserService>();
            var userRepo = scope.ServiceProvider.GetRequiredService<PortManagement.Domain.Users.IUserRepository>();

            _logger.LogInformation("Seeding Users...");

            // Check if supervisor already exists
            var existingSupervisor = await userRepo.GetByExternalUserIdAsync("auth0|6952dc518bce44d8459fd1c9");
            
            if (existingSupervisor == null)
            {
                _logger.LogInformation("Creating Port Operations Supervisor user...");
                
                var supervisorDto = new PortManagement.Domain.Users.AssignUserRolesDto
                {
                    UserId = "auth0|6952dc518bce44d8459fd1c9",
                    Email = "supervisor@portmanagement.com",
                    Name = "Port Operations Supervisor",
                    Roles = new List<string> { "PortOperationsSupervisor" },
                    ResendActivationLink = false
                };

                var supervisor = await userService.AssignRolesAsync(supervisorDto);
                
                // Manually activate the user
                await userService.ManualActivateAsync("auth0|6952dc518bce44d8459fd1c9");
                
                _logger.LogInformation($"Created and activated user: {supervisor.Email}");
            }
            else
            {
                _logger.LogInformation("Port Operations Supervisor already exists, skipping...");
            }
        }
    }
}