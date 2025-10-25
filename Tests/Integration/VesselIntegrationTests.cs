using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Shared;
using PortManagement.Infrastructure;
using PortManagement.Infrastructure.Vessels.VesselRecords;
using PortManagement.Infrastructure.Vessels.VesselTypes;

namespace Tests.Integration
{
    public class VesselIntegrationTests : IDisposable
    {
        private readonly ServiceProvider _serviceProvider;
        private readonly PortManagementDbContext _context;
        private readonly VesselService _vesselService;
        private readonly VesselTypeService _vesselTypeService;

        // Helper methods to create unique instances
        private VesselPersonnel CreateCaptain(string name = "Captain Smith") 
        {
            var uniqueId = Guid.NewGuid().ToString("N")[..8]; // Use 8 chars for uniqueness
            return new VesselPersonnel($"{name}_{uniqueId}", "Master");
        }
        
        private List<VesselPersonnel> CreateCrew(string prefix = "")
        {
            var uniqueId = Guid.NewGuid().ToString("N")[..8]; // Use 8 chars for uniqueness
            return new List<VesselPersonnel>
            {
                new VesselPersonnel($"{prefix}John_{uniqueId}", "Engineer"),
                new VesselPersonnel($"{prefix}Jane_{uniqueId}", "Officer")
            };
        }

        public VesselIntegrationTests()
        {
            var services = new ServiceCollection();

            // Configure in-memory database
            services.AddDbContext<PortManagementDbContext>(options =>
                options.UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()));

            // Register dependencies
            services.AddScoped<IUnitOfWork, UnitOfWork>();
            services.AddScoped<IVesselRepository, VesselRepository>();
            services.AddScoped<IVesselTypeRepository, VesselTypeRepository>();
            services.AddScoped<VesselService>();
            services.AddScoped<VesselTypeService>();

            _serviceProvider = services.BuildServiceProvider();

            _context = _serviceProvider.GetService<PortManagementDbContext>();
            _vesselService = _serviceProvider.GetService<VesselService>();
            _vesselTypeService = _serviceProvider.GetService<VesselTypeService>();

            // Ensure database is created
            _context.Database.EnsureCreated();
        }

        #region CRUD Integration Tests

        [Fact]
        public async Task AddAsync_WithValidData_ShouldPersistToDatabase()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            var dto = new CreatingVesselDto
            {
                VesselName = "Integration Test Vessel",
                IMONumber = "9876543",
                Owner = "Test Owner",
                Captain = CreateCaptain(),
                Crew = CreateCrew(),
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = vesselType.Id
            };

            // Act
            var result = await _vesselService.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.NotEqual(Guid.Empty, result.Id);

            // Verify in database
            var vesselInDb = await _context.Vessels
                .Include(v => v.VesselType)
                .FirstOrDefaultAsync(v => v.Id == new VesselId(result.Id));

            Assert.NotNull(vesselInDb);
            Assert.Equal(dto.VesselName, vesselInDb.VesselName);
            Assert.Equal(dto.IMONumber, vesselInDb.IMONumber);
            Assert.Equal(dto.Owner, vesselInDb.Owner);
            Assert.Equal(dto.Captain.Name, vesselInDb.Captain.Name);
            Assert.Equal(dto.Crew.Count, vesselInDb.Crew.Count);
            Assert.NotNull(vesselInDb.VesselType);
        }

        [Fact]
        public async Task GetByIdAsync_WithExistingVessel_ShouldReturnVesselWithNavigationProperties()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            var vessel = await CreateVesselAsync("Test Vessel", "9876543", vesselType.Id);

            // Act
            var result = await _vesselService.GetByIdAsync(new VesselId(vessel.Id));

            // Assert
            Assert.NotNull(result);
            Assert.Equal(vessel.VesselName, result.VesselName);
            Assert.Equal(vessel.IMONumber, result.IMONumber);
            Assert.Equal(vesselType.Id, result.VesselTypeId.AsGuid());
        }

        [Fact]
        public async Task UpdateAsync_WithValidData_ShouldUpdateInDatabase()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            var vessel = await CreateVesselAsync("Original Name", "9876543", vesselType.Id);

            var updateDto = new VesselDto
            {
                Id = vessel.Id,
                VesselName = "Updated Name",
                IMONumber = "9074729", // Different valid IMO
                Owner = "Updated Owner",
                Captain = new VesselPersonnel("New Captain", "Master"),
                Crew = new List<VesselPersonnel> { new VesselPersonnel("New Engineer", "Chief Engineer") },
                SafetyCrew = new List<VesselPersonnel> { new VesselPersonnel("Safety Officer", "Safety") },
                VesselTypeId = new VesselTypeId(vesselType.Id)
            };

            // Act
            var result = await _vesselService.UpdateAsync(vessel.Id, updateDto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Updated Name", result.VesselName);
            Assert.Equal("9074729", result.IMONumber);

            // Verify in database
            var vesselInDb = await _context.Vessels.FirstOrDefaultAsync(v => v.Id == new VesselId(vessel.Id));
            Assert.NotNull(vesselInDb);
            Assert.Equal("Updated Name", vesselInDb.VesselName);
            Assert.Equal("9074729", vesselInDb.IMONumber);
            Assert.Equal("Updated Owner", vesselInDb.Owner);
            Assert.Equal("New Captain", vesselInDb.Captain.Name);
            Assert.Single(vesselInDb.Crew);
            Assert.Single(vesselInDb.SafetyCrew);
        }

        [Fact]
        public async Task DeleteAsync_WithExistingVessel_ShouldRemoveFromDatabase()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            var vessel = await CreateVesselAsync("To Delete", "9876543", vesselType.Id);

            // Act
            var result = await _vesselService.DeleteAsync(new VesselId(vessel.Id));

            // Assert
            Assert.NotNull(result);
            Assert.Equal("To Delete", result.VesselName);

            // Verify removed from database
            var vesselInDb = await _context.Vessels.FirstOrDefaultAsync(v => v.Id == new VesselId(vessel.Id));
            Assert.Null(vesselInDb);
        }

        [Fact]
        public async Task GetAllAsync_WithMultipleVessels_ShouldReturnAllWithNavigationProperties()
        {
            // Arrange
            var vesselType1 = await CreateVesselTypeAsync("Container Ship A");
            var vesselType2 = await CreateVesselTypeAsync("Bulk Carrier");

            await CreateVesselAsync("Vessel 1", "9876543", vesselType1.Id);
            await CreateVesselAsync("Vessel 2", "9074729", vesselType2.Id);

            // Act
            var result = await _vesselService.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, v => Assert.NotEqual(Guid.Empty, v.VesselTypeId.AsGuid()));
        }

        #endregion

        #region Business Rules Integration Tests

        [Fact]
        public async Task AddAsync_WithDuplicateIMO_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            
            // Create first vessel
            await CreateVesselAsync("First Vessel", "9876543", vesselType.Id);

            // Try to create second vessel with same IMO
            var dto = new CreatingVesselDto
            {
                VesselName = "Second Vessel",
                IMONumber = "9876543", // Same IMO
                Owner = "Different Owner",
                Captain = CreateCaptain(),
                Crew = CreateCrew(),
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = vesselType.Id
            };

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _vesselService.AddAsync(dto));

            Assert.Contains("already exists", exception.Message);

            // Verify only one vessel exists
            var vesselsCount = await _context.Vessels.CountAsync();
            Assert.Equal(1, vesselsCount);
        }

        [Fact]
        public async Task UpdateAsync_WithDuplicateIMO_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            
            var vessel1 = await CreateVesselAsync("Vessel 1", "9876543", vesselType.Id);
            var vessel2 = await CreateVesselAsync("Vessel 2", "9074729", vesselType.Id);

            var updateDto = new VesselDto
            {
                Id = vessel2.Id,
                VesselName = "Vessel 2 Updated",
                IMONumber = "9876543", // Same as vessel1
                Owner = "Updated Owner",
                Captain = CreateCaptain(),
                Crew = CreateCrew(),
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = new VesselTypeId(vesselType.Id)
            };

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _vesselService.UpdateAsync(vessel2.Id, updateDto));

            Assert.Contains("already exists", exception.Message);

            // Verify vessel2 IMO unchanged
            var vessel2InDb = await _context.Vessels.FirstOrDefaultAsync(v => v.Id == new VesselId(vessel2.Id));
            Assert.Equal("9074729", vessel2InDb.IMONumber);
        }

        [Fact]
        public async Task AddAsync_WithInvalidVesselType_ShouldThrowException()
        {
            // Arrange
            var nonExistentVesselTypeId = Guid.NewGuid();
            var dto = new CreatingVesselDto
            {
                VesselName = "Test Vessel",
                IMONumber = "8459593",
                Owner = "Test Owner",
                Captain = CreateCaptain(),
                Crew = CreateCrew(),
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = nonExistentVesselTypeId
            };

            // Act & Assert
            // This should fail during vessel creation due to foreign key constraint
            await Assert.ThrowsAnyAsync<Exception>(() => _vesselService.AddAsync(dto));
        }

        #endregion

        #region Search Integration Tests

        [Fact]
        public async Task SearchAsync_WithFilters_ShouldReturnCorrectResults()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync();
            
            await CreateVesselAsync("Pacific Star", "1111117", vesselType.Id, "MSC Company");
            await CreateVesselAsync("Atlantic Queen", "9876543", vesselType.Id, "Maersk Shipping");

            // Act & Assert - Search by vessel name
            var atlanticVessels = await _vesselService.SearchAsync(null, "Atlantic", null);
            Assert.Single(atlanticVessels);
            Assert.All(atlanticVessels, v => Assert.Contains("Atlantic", v.VesselName));

            // Act & Assert - Search by owner
            var maerskVessels = await _vesselService.SearchAsync(null, null, "Maersk");
            Assert.Single(maerskVessels);
            Assert.All(maerskVessels, v => Assert.Contains("Maersk", v.Owner));

            // Act & Assert - Combined search
            var combinedSearch = await _vesselService.SearchAsync(null, "Atlantic", "Maersk");
            Assert.Single(combinedSearch);
        }

        #endregion

        #region Relationship Integration Tests

        [Fact]
        public async Task VesselWithVesselType_ShouldMaintainRelationship()
        {
            // Arrange
            var vesselType = await CreateVesselTypeAsync("Container Ship A");
            var vessel = await CreateVesselAsync("Test Vessel", "9876543", vesselType.Id);

            // Act - Retrieve vessel with navigation property
            var vesselFromDb = await _context.Vessels
                .Include(v => v.VesselType)
                .FirstOrDefaultAsync(v => v.Id == new VesselId(vessel.Id));

            // Assert
            Assert.NotNull(vesselFromDb);
            Assert.NotNull(vesselFromDb.VesselType);
            Assert.Equal(vesselType.VesselTypeName, vesselFromDb.VesselType.VesselTypeName);
            Assert.Equal(vesselType.Id, vesselFromDb.VesselTypeId.AsGuid());
        }

        #endregion

        #region Helper Methods

        private async Task<VesselTypeDto> CreateVesselTypeAsync(string name = "Test Vessel Type")
        {
            var dto = new CreatingVesselTypeDto(
                name,
                "Test Description",
                10000.0,
                new OperationalConstraints(10, 8, 6)
            );

            return await _vesselTypeService.AddAsync(dto);
        }

        private async Task<VesselDto> CreateVesselAsync(string name, string imo, Guid vesselTypeId, string owner = "Test Owner")
        {
            var dto = new CreatingVesselDto
            {
                VesselName = name,
                IMONumber = imo,
                Owner = owner,
                Captain = CreateCaptain($"{name}_Captain"),
                Crew = CreateCrew($"{name}_"),
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = vesselTypeId
            };

            return await _vesselService.AddAsync(dto);
        }

        #endregion

        public void Dispose()
        {
            _context?.Dispose();
            _serviceProvider?.Dispose();
        }
    }
}











