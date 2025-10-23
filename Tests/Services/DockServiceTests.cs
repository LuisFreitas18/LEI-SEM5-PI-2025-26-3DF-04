using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Resources;

namespace Tests.Services
{
    public class DockServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<IDockRepository> _mockDockRepo;
        private readonly Mock<IStorageAreaRepository> _mockStorageAreaRepo;
        private readonly Mock<IVesselTypeRepository> _mockVesselTypeRepo;
        private readonly DockService _service;

        public DockServiceTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockDockRepo = new Mock<IDockRepository>();
            _mockStorageAreaRepo = new Mock<IStorageAreaRepository>();
            _mockVesselTypeRepo = new Mock<IVesselTypeRepository>();
            _service = new DockService(_mockUnitOfWork.Object, _mockDockRepo.Object, _mockStorageAreaRepo.Object, _mockVesselTypeRepo.Object);
        }

        #region GetAllAsync Tests

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllDocks()
        {
            // Arrange
            var docks = new List<Dock>
            {
                new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>()),
                new Dock("Dock B", "South Terminal", 250.0, 45.0, 12.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>())
            };
            _mockDockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(docks);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.Contains(result, dto => dto.DockName == "Dock A");
            Assert.Contains(result, dto => dto.DockName == "Dock B");
            _mockDockRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }

        #endregion

        #region GetByIdAsync Tests

        [Fact]
        public async Task GetByIdAsync_WithValidId_ShouldReturnDock()
        {
            // Arrange
            var dock = new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>());
            var dockId = dock.Id;

            _mockDockRepo.Setup(r => r.GetByIdAsync(dockId)).ReturnsAsync(dock);

            // Act
            var result = await _service.GetByIdAsync(dockId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Dock A", result.DockName);
            _mockDockRepo.Verify(r => r.GetByIdAsync(dockId), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithInvalidId_ShouldReturnNull()
        {
            // Arrange
            _mockDockRepo.Setup(r => r.GetByIdAsync(It.IsAny<DockId>())).ReturnsAsync((Dock)null);

            // Act
            var result = await _service.GetByIdAsync(new DockId(Guid.NewGuid()));

            // Assert
            Assert.Null(result);
            _mockDockRepo.Verify(r => r.GetByIdAsync(It.IsAny<DockId>()), Times.Once);
        }

        #endregion

        #region AddAsync Tests

        [Fact]
        public async Task AddAsync_WithValidData_ShouldCreateDock()
        {
            // Arrange
            var dto = new CreatingDockDto
            {
                DockName = "Dock C",
                DockLocation = "East Terminal",
                Length = 350.0,
                Depth = 55.0,
                MaxDraft = 14.0,
                StorageAreas = new List<Guid>(),
                VesselTypes = new List<Guid>()
            };

            _mockDockRepo.Setup(r => r.AddAsync(It.IsAny<Dock>())).ReturnsAsync((Dock dock) => dock);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.DockName, result.DockName);
            Assert.Equal(dto.DockLocation, result.DockLocation);
            Assert.Equal(dto.Length, result.Length);
            _mockDockRepo.Verify(r => r.AddAsync(It.IsAny<Dock>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }
        
        [Fact]
        public async Task AddAsync_WithDuplicateDockName_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var dto = new CreatingDockDto
            {
                DockName = "Dock C",
                DockLocation = "East Terminal",
                Length = 350.0,
                Depth = 55.0,
                MaxDraft = 14.0,
                StorageAreas = new List<Guid>(),
                VesselTypes = new List<Guid>()
            };

            _mockDockRepo.Setup(r => r.ExistsWithDockNameAsync(dto.DockName)).ReturnsAsync(true);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.AddAsync(dto));
            Assert.Equal($"Dock with name '{dto.DockName}' already exists.", exception.Message);

            _mockDockRepo.Verify(r => r.ExistsWithDockNameAsync(dto.DockName), Times.Once);
        }

        #endregion

        #region UpdateAsync Tests
        
        [Fact]
        public async Task UpdateAsync_WithValidData_ShouldUpdateDock()
        {
            // Arrange
            var dock = new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>());
            var dto = new DockDto
            {
                Id = dock.Id.AsGuid(),
                DockName = "Updated Dock",
                DockLocation = "Updated Location",
                Length = 350.0,
                Depth = 55.0,
                MaxDraft = 16.0,
                StorageAreas = new List<Guid>(),
                VesselTypes = new List<Guid>()
            };

            _mockDockRepo.Setup(r => r.GetByIdAsync(dock.Id)).ReturnsAsync(dock);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.DockName, result.DockName);
            Assert.Equal(dto.DockLocation, result.DockLocation);
            _mockDockRepo.Verify(r => r.GetByIdAsync(dock.Id), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        #endregion
        
        #region DeleteAsync Tests

        [Fact]
        public async Task DeleteAsync_WithExistingDock_ShouldDeleteDock()
        {
            // Arrange
            var dock = new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>());
            var dockId = dock.Id;

            _mockDockRepo.Setup(r => r.GetByIdAsync(dockId)).ReturnsAsync(dock);
            _mockDockRepo.Setup(r => r.Remove(It.IsAny<Dock>())).Verifiable();
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1).Verifiable();

            // Act
            var result = await _service.DeleteAsync(dockId);

            // Assert
            Assert.NotNull(result);
            _mockDockRepo.Verify(r => r.Remove(It.IsAny<Dock>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }
        
        [Fact]
        public async Task DeleteAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var dockId = new DockId(Guid.NewGuid());
            _mockDockRepo.Setup(r => r.GetByIdAsync(dockId)).ReturnsAsync((Dock)null);

            // Act
            var result = await _service.DeleteAsync(dockId);

            // Assert
            Assert.Null(result);
            _mockDockRepo.Verify(r => r.GetByIdAsync(dockId), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }



        #endregion

        #region SearchAsync Tests

        [Fact]
        public async Task SearchAsync_WithDockNameFilter_ShouldReturnFilteredDocks()
        {
            // Arrange
            var docks = new List<Dock>
            {
                new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>()),
                new Dock("Dock B", "South Terminal", 250.0, 45.0, 12.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>())
            };

            _mockDockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(docks);

            // Act
            var result = await _service.SearchAsync("Dock A", null, null);

            // Assert
            Assert.Single(result);
            Assert.Contains(result, dto => dto.DockName == "Dock A");
            _mockDockRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task SearchAsync_WithMultipleFilters_ShouldReturnFilteredDocks()
        {
            // Arrange
            var docks = new List<Dock>
            {
                new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>()),
                new Dock("Dock B", "South Terminal", 250.0, 45.0, 12.0, new List<StorageArea>(), new List<VesselType>(), new List<Resource>())
            };

            _mockDockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(docks);

            // Act
            var result = await _service.SearchAsync("Dock B", "South Terminal", null);

            // Assert
            Assert.Single(result);
            Assert.Contains(result, dto => dto.DockName == "Dock B");
            _mockDockRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }
        
        #endregion
        
    } 
    
}
