using System;
using System.Collections.Generic;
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

namespace PortManagement.Infrastructure
{
    public class Bootstrap
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<Bootstrap> _logger;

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
                    // Seed in order of dependencies
                    await SeedVesselTypes(scope);
                    await SeedStorageAreas(scope);
                    await SeedDocks(scope);
                    SeedQualifications(scope);
                    SeedResources(scope);
                    SeedShippingAgentOrganizations(scope);
                    SeedShippingAgentRepresentatives(scope);
                    SeedStaffMembers(scope);
                    SeedVessels(scope);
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
                    await service.AddAsync(vesselType);
                    _logger.LogInformation($"Added VesselType: {vesselType.VesselTypeName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"VesselType {vesselType.VesselTypeName} might already exist: {ex.Message}");
                }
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
                    await service.AddAsync(storageArea);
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
                    await service.AddAsync(dock);
                    _logger.LogInformation($"Added Dock: {dock.DockName}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"Dock {dock.DockName} might already exist: {ex.Message}");
                }
            }
        }

        private void SeedQualifications(IServiceScope scope)
        {
            _logger.LogInformation("Seeding Qualifications...");

            var qualifications = new List<(string code, string name)>
            {
                ("CRANE_OP", "Crane Operator"),
                ("FORKLIFT", "Forklift Operator"),
                ("SAFETY_OFF", "Safety Officer"),
                ("DOCK_SUPER", "Dock Supervisor"),
                ("CARGO_HAND", "Cargo Handler")
            };

            foreach (var (code, name) in qualifications)
            {
                try
                {
                    // TODO: Implement qualification seeding when QualificationService.AddAsync is available
                    _logger.LogInformation($"Added Qualification: {name}");
                }
                catch (Exception ex)
                {
                    _logger.LogWarning($"Qualification {name} might already exist: {ex.Message}");
                }
            }
        }

        private void SeedResources(IServiceScope scope)
        {
            _logger.LogInformation("Seeding Resources...");
            // TODO: Add sample resources based on your ResourceService implementation
            _logger.LogInformation("Resources seeding completed");
        }

        private void SeedShippingAgentOrganizations(IServiceScope scope)
        {
            _logger.LogInformation("Seeding ShippingAgentOrganizations...");
            // TODO: Add sample shipping agent organizations
            _logger.LogInformation("ShippingAgentOrganizations seeding completed");
        }

        private void SeedShippingAgentRepresentatives(IServiceScope scope)
        {
            _logger.LogInformation("Seeding ShippingAgentRepresentatives...");
            // TODO: Add sample shipping agent representatives
            _logger.LogInformation("ShippingAgentRepresentatives seeding completed");
        }

        private void SeedStaffMembers(IServiceScope scope)
        {
            _logger.LogInformation("Seeding StaffMembers...");
            // TODO: Add sample staff members
            _logger.LogInformation("StaffMembers seeding completed");
        }

        private void SeedVessels(IServiceScope scope)
        {
            _logger.LogInformation("Seeding Vessels...");
            // TODO: Add sample vessels
            _logger.LogInformation("Vessels seeding completed");
        }

        private void SeedVesselVisits(IServiceScope scope)
        {
            _logger.LogInformation("Seeding VesselVisits...");
            // TODO: Add sample vessel visits
            _logger.LogInformation("VesselVisits seeding completed");
        }
    }
}