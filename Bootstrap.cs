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
This Privacy Policy describes how we collect, use, and protect your personal information when using the Port Management System.

## 2. Information We Collect
We collect the following types of information:
- User identification and contact details (name, email)
- Authentication information (Auth0 user ID)
- Role and access permissions
- Activity logs and system usage data
- IP addresses for security purposes

## 3. How We Use Your Information
Your information is used to:
- Provide access to the Port Management System
- Manage user accounts and permissions
- Monitor system security and prevent unauthorized access
- Improve system functionality and user experience
- Comply with legal obligations

## 4. Data Sharing
We do not sell, rent, or share your personal information with third parties except:
- When required by law or legal process
- To protect the rights, property, or safety of the Port Management System
- With your explicit consent

## 5. Data Security
We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.

## 6. Your Rights
Under GDPR, you have the right to:
- Access your personal data
- Correct inaccurate data
- Request deletion of your data
- Object to data processing
- Data portability

To exercise these rights, contact your system administrator.

## 7. Data Retention
We retain your personal information for as long as necessary to provide services and comply with legal obligations.

## 8. Changes to This Policy
We may update this Privacy Policy from time to time. You will be notified of any significant changes and required to accept the new policy.

## 9. Contact
For questions about this Privacy Policy, contact your Port Authority administrator.

**Effective Date:** " + DateTime.UtcNow.ToString("yyyy-MM-dd") + @"
**Last Updated:** " + DateTime.UtcNow.ToString("yyyy-MM-dd"),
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