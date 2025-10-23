using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;

namespace Controllers.Tests.Services
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = agregado e 2 ou + camadas
    /// Testa o ResourceService com repositories mockados
    /// </summary>
    public class ResourceServiceTests
    {
        private readonly Mock<IResourceRepository> _mockResourceRepo;
        private readonly Mock<IQualificationRepository> _mockQualificationRepo;
        private readonly Mock<IDockRepository> _mockDockRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly ResourceService _service;

        public ResourceServiceTests()
        {
            _mockResourceRepo = new Mock<IResourceRepository>();
            _mockQualificationRepo = new Mock<IQualificationRepository>();
            _mockDockRepo = new Mock<IDockRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            
            _service = new ResourceService(
                _mockUnitOfWork.Object,
                _mockResourceRepo.Object,
                _mockQualificationRepo.Object,
                _mockDockRepo.Object
            );
        }

        #region GetAllAsync Tests

        [Fact]
        public async Task GetAllAsync_ReturnsAllResources()
        {
            // Arrange
            var resources = new List<Resource>
            {
                CreateTestTruck("TRK001"),
                CreateTestYardCrane("YCRANE001")
            };
            _mockResourceRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
            _mockResourceRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetAllAsync_WithNoResources_ReturnsEmptyList()
        {
            // Arrange
            _mockResourceRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<Resource>());

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.NotNull(result);
            Assert.Empty(result);
        }

        #endregion

        #region GetByCodeAsync Tests

        [Fact]
        public async Task GetByCodeAsync_WithValidCode_ReturnsResource()
        {
            // Arrange
            var resource = CreateTestTruck("TRK001");
            _mockResourceRepo.Setup(r => r.GetByCodeAsync("TRK001")).ReturnsAsync(resource);

            // Act
            var result = await _service.GetByCodeAsync("TRK001");

            // Assert
            Assert.NotNull(result);
            Assert.Equal("TRK001", result.Code);
            _mockResourceRepo.Verify(r => r.GetByCodeAsync("TRK001"), Times.Once);
        }

        [Fact]
        public async Task GetByCodeAsync_WithInvalidCode_ReturnsNull()
        {
            // Arrange
            _mockResourceRepo.Setup(r => r.GetByCodeAsync(It.IsAny<string>())).ReturnsAsync((Resource)null);

            // Act
            var result = await _service.GetByCodeAsync("INVALID");

            // Assert
            Assert.Null(result);
        }

        #endregion

        #region AddAsync Tests

        [Fact]
        public async Task AddAsync_WithValidTruckData_CreatesResource()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string>(),
                RequiredQualificationCodes = new List<string>()
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);
            _mockResourceRepo.Setup(r => r.AddAsync(It.IsAny<Resource>())).ReturnsAsync((Resource r) => r);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("TRK001", result.Code);
            Assert.Equal("Heavy Duty Truck", result.Description);
            Assert.Equal(ResourceStatus.Active, result.Status);
            _mockResourceRepo.Verify(r => r.AddAsync(It.IsAny<Resource>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddAsync_WithValidYardCraneData_CreatesResource()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "YCRANE001",
                Description = "Yard Crane",
                IsMovable = true,
                MovableType = MovableResourceType.YardCrane,
                CraneContainersPerHour = 20,
                SetupTimeSeconds = 600,
                AssignedDockIds = new List<string>(),
                RequiredQualificationCodes = new List<string>()
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("YCRANE001")).ReturnsAsync(false);
            _mockResourceRepo.Setup(r => r.AddAsync(It.IsAny<Resource>())).ReturnsAsync((Resource r) => r);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("YCRANE001", result.Code);
            Assert.True(result.IsMovable);
            Assert.Equal(20, result.CraneContainersPerHour);
        }

        [Fact]
        public async Task AddAsync_WithValidSTSCraneData_CreatesResource()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "STS001",
                Description = "Ship-to-Shore Crane",
                IsMovable = false,
                StaticType = StaticResourceType.STS_Crane,
                CraneContainersPerHour = 30,
                SetupTimeSeconds = 0,
                AssignedDockIds = new List<string>(),
                RequiredQualificationCodes = new List<string>()
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("STS001")).ReturnsAsync(false);
            _mockResourceRepo.Setup(r => r.AddAsync(It.IsAny<Resource>())).ReturnsAsync((Resource r) => r);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("STS001", result.Code);
            Assert.False(result.IsMovable);
            Assert.Equal(30, result.CraneContainersPerHour);
        }

        [Fact]
        public async Task AddAsync_WithDuplicateCode_ThrowsException()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(true);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
            Assert.Contains("already exists", exception.Message);
        }

        [Fact]
        public async Task AddAsync_WithValidDockIds_AssignsDocksToResource()
        {
            // Arrange
            var dockId = Guid.NewGuid();
            var dock = CreateTestDock("DOCK1", dockId);
            
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string> { dockId.ToString() },
                RequiredQualificationCodes = new List<string>()
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);
            _mockDockRepo.Setup(r => r.GetByIdAsync(It.IsAny<DockId>())).ReturnsAsync(dock);
            _mockResourceRepo.Setup(r => r.AddAsync(It.IsAny<Resource>())).ReturnsAsync((Resource r) => r);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Single(result.AssignedDockIds);
            Assert.NotEmpty(result.AssignedDockIds);
            _mockDockRepo.Verify(r => r.GetByIdAsync(It.IsAny<DockId>()), Times.Once);
        }

        [Fact]
        public async Task AddAsync_WithInvalidDockId_ThrowsException()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string> { "invalid-guid" }
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
            Assert.Contains("Invalid dock ID format", exception.Message);
        }

        [Fact]
        public async Task AddAsync_WithNonExistentDockId_ThrowsException()
        {
            // Arrange
            var dockId = Guid.NewGuid();
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string> { dockId.ToString() }
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);
            _mockDockRepo.Setup(r => r.GetByIdAsync(It.IsAny<DockId>())).ReturnsAsync((Dock)null);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
            Assert.Contains("does not exist", exception.Message);
        }

        [Fact]
        public async Task AddAsync_WithValidQualifications_AddsQualificationsToResource()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string>(),
                RequiredQualificationCodes = new List<string> { "CERT001", "CERT002" }
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);
            _mockQualificationRepo.Setup(r => r.ExistsWithCodeAsync("CERT001")).ReturnsAsync(true);
            _mockQualificationRepo.Setup(r => r.ExistsWithCodeAsync("CERT002")).ReturnsAsync(true);
            _mockResourceRepo.Setup(r => r.AddAsync(It.IsAny<Resource>())).ReturnsAsync((Resource r) => r);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.RequiredQualifications.Count);
            Assert.Contains("CERT001", result.RequiredQualifications);
            Assert.Contains("CERT002", result.RequiredQualifications);
        }

        [Fact]
        public async Task AddAsync_WithInvalidQualificationCode_ThrowsException()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                RequiredQualificationCodes = new List<string> { "INVALID" }
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);
            _mockQualificationRepo.Setup(r => r.ExistsWithCodeAsync("INVALID")).ReturnsAsync(false);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
            Assert.Contains("does not exist", exception.Message);
        }

        [Fact]
        public async Task AddAsync_WithInvalidCapacityForType_ThrowsException()
        {
            // Arrange - Truck without truck capacities
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                CraneContainersPerHour = 20, // Wrong capacity for truck
                SetupTimeSeconds = 300
            };

            _mockResourceRepo.Setup(r => r.ExistsWithCodeAsync("TRK001")).ReturnsAsync(false);

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
        }

        #endregion

        #region UpdateAsync Tests

        [Fact]
        public async Task UpdateAsync_WithValidData_UpdatesResource()
        {
            // Arrange
            var resource = CreateTestTruck("TRK001");
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Updated Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 3,
                TruckAverageSpeedPerHour = 70,
                SetupTimeSeconds = 400,
                AssignedDockIds = new List<string>(),
                RequiredQualificationCodes = new List<string>()
            };

            _mockResourceRepo.Setup(r => r.GetByCodeAsync("TRK001")).ReturnsAsync(resource);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync("TRK001", dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Updated Heavy Duty Truck", result.Description);
            Assert.Equal(3, result.TruckContainersPerTrip);
            Assert.Equal(70, result.TruckAverageSpeedPerHour);
            Assert.Equal(400, result.SetupTimeSeconds);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingResource_ReturnsNull()
        {
            // Arrange
            var dto = new CreatingResourceDto
            {
                Code = "INVALID",
                Description = "Test",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300
            };

            _mockResourceRepo.Setup(r => r.GetByCodeAsync("INVALID")).ReturnsAsync((Resource)null);

            // Act
            var result = await _service.UpdateAsync("INVALID", dto);

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task UpdateAsync_WithNewDocks_UpdatesAssignedDocks()
        {
            // Arrange
            var resource = CreateTestTruck("TRK001");
            var dockId = Guid.NewGuid();
            var dock = CreateTestDock("DOCK1", dockId);
            
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string> { dockId.ToString() },
                RequiredQualificationCodes = new List<string>()
            };

            _mockResourceRepo.Setup(r => r.GetByCodeAsync("TRK001")).ReturnsAsync(resource);
            _mockDockRepo.Setup(r => r.GetByIdAsync(It.IsAny<DockId>())).ReturnsAsync(dock);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync("TRK001", dto);

            // Assert
            Assert.NotNull(result);
            Assert.Single(result.AssignedDockIds);
        }

        [Fact]
        public async Task UpdateAsync_WithNewQualifications_UpdatesRequiredQualifications()
        {
            // Arrange
            var resource = CreateTestTruck("TRK001");
            var dto = new CreatingResourceDto
            {
                Code = "TRK001",
                Description = "Heavy Duty Truck",
                IsMovable = true,
                MovableType = MovableResourceType.Truck,
                TruckContainersPerTrip = 2,
                TruckAverageSpeedPerHour = 60,
                SetupTimeSeconds = 300,
                AssignedDockIds = new List<string>(),
                RequiredQualificationCodes = new List<string> { "CERT001" }
            };

            _mockResourceRepo.Setup(r => r.GetByCodeAsync("TRK001")).ReturnsAsync(resource);
            _mockQualificationRepo.Setup(r => r.ExistsWithCodeAsync("CERT001")).ReturnsAsync(true);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync("TRK001", dto);

            // Assert
            Assert.NotNull(result);
            Assert.Single(result.RequiredQualifications);
            Assert.Contains("CERT001", result.RequiredQualifications);
        }

        #endregion

        #region ActivateAsync and DeactivateAsync Tests

        [Fact]
        public async Task DeactivateAsync_WithValidCode_DeactivatesResource()
        {
            // Arrange
            var resource = CreateTestTruck("TRK001");
            _mockResourceRepo.Setup(r => r.GetByCodeAsync("TRK001")).ReturnsAsync(resource);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.DeactivateAsync("TRK001");

            // Assert
            Assert.NotNull(result);
            Assert.Equal(ResourceStatus.Inactive, result.Status);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task DeactivateAsync_WithInvalidCode_ReturnsNull()
        {
            // Arrange
            _mockResourceRepo.Setup(r => r.GetByCodeAsync("INVALID")).ReturnsAsync((Resource)null);

            // Act
            var result = await _service.DeactivateAsync("INVALID");

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task ActivateAsync_WithInactiveResource_ActivatesResource()
        {
            // Arrange
            var resource = CreateTestTruck("TRK001");
            resource.Deactivate();
            _mockResourceRepo.Setup(r => r.GetByCodeAsync("TRK001")).ReturnsAsync(resource);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.ActivateAsync("TRK001");

            // Assert
            Assert.NotNull(result);
            Assert.Equal(ResourceStatus.Active, result.Status);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ActivateAsync_WithInvalidCode_ReturnsNull()
        {
            // Arrange
            _mockResourceRepo.Setup(r => r.GetByCodeAsync("INVALID")).ReturnsAsync((Resource)null);

            // Act
            var result = await _service.ActivateAsync("INVALID");

            // Assert
            Assert.Null(result);
        }

        #endregion

        #region SearchAsync Tests

        [Fact]
        public async Task SearchAsync_WithValidSearchTerm_ReturnsMatchingResources()
        {
            // Arrange
            var resources = new List<Resource>
            {
                CreateTestTruck("TRK001"),
                CreateTestTruck("TRK002")
            };
            _mockResourceRepo.Setup(r => r.SearchByCodeOrDescriptionAsync("TRK")).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync("TRK");

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
            _mockResourceRepo.Verify(r => r.SearchByCodeOrDescriptionAsync("TRK"), Times.Once);
        }

        [Fact]
        public async Task SearchAsync_WithEmptySearchTerm_ReturnsAllResources()
        {
            // Arrange
            var resources = new List<Resource>
            {
                CreateTestTruck("TRK001"),
                CreateTestYardCrane("YCRANE001")
            };
            _mockResourceRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(resources);

            // Act
            var result = await _service.SearchAsync("");

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
            _mockResourceRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }

        #endregion

        #region Helper Methods

        private Resource CreateTestTruck(string code)
        {
            return new Resource(
                code,
                new ResourceDescription("Heavy Duty Truck"),
                new ResourceType(MovableResourceType.Truck),
                new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60),
                new SetupTime(300)
            );
        }

        private Resource CreateTestYardCrane(string code)
        {
            return new Resource(
                code,
                new ResourceDescription("Yard Crane"),
                new ResourceType(MovableResourceType.YardCrane),
                new ResourceCapacity(craneContainersPerHour: 20),
                new SetupTime(600)
            );
        }

        private Dock CreateTestDock(string name, Guid? id = null)
        {
            return new Dock(
                name,
                "Test Location",
                300.0,
                50.0,
                15.0,
                new List<StorageArea>(),
                new List<VesselType>(),
                new List<Resource>()
            );
        }

        #endregion
    }
}
