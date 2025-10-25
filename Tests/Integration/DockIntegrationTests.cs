using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Shared;
using PortManagement.Infrastructure;
using PortManagement.Infrastructure.Docks;
using PortManagement.Infrastructure.Shared;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;

namespace Tests.Integration
{
    public class DockIntegrationTests : IDisposable
    {
        private readonly PortManagementDbContext _context;
        private readonly DockRepository _repository;
        private readonly UnitOfWork _unitOfWork;

        public DockIntegrationTests()
        {
            var services = new ServiceCollection();
            services.AddDbContext<PortManagementDbContext>(opt =>
                opt.UseInMemoryDatabase("DockIntegrationTestDb" + Guid.NewGuid().ToString()));

            var serviceProvider = services.BuildServiceProvider();
            _context = serviceProvider.GetRequiredService<PortManagementDbContext>();
            _repository = new DockRepository(_context);
            _unitOfWork = new UnitOfWork(_context);
        }

        #region Repository Tests

        [Fact]
        public async Task AddAsync_WithValidDock_ShouldPersistToDatabase()
        {
            // Arrange
            var dock = new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.NotNull(savedDock);
            Assert.Equal(dock.DockName, savedDock.DockName);
            Assert.Equal(dock.DockLocation, savedDock.DockLocation);
            Assert.Equal(dock.Length, savedDock.Length);
            Assert.Equal(dock.Depth, savedDock.Depth);
            Assert.Equal(dock.MaxDraft, savedDock.MaxDraft);
        }

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnDock()
        {
            // Arrange
            var dock = new Dock("Dock B", "South Terminal", 250.0, 40.0, 12.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.GetByIdAsync(dock.Id);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dock.Id, result.Id);
            Assert.Equal(dock.DockName, result.DockName);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var nonExistingId = new DockId(Guid.NewGuid());

            // Act
            var result = await _repository.GetByIdAsync(nonExistingId);

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task GetAllAsync_WithMultipleDocks_ShouldReturnAll()
        {
            // Arrange
            var dock1 = new Dock("Dock A", "North Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            var dock2 = new Dock("Dock B", "South Terminal", 250.0, 40.0, 12.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            await _repository.AddAsync(dock1);
            await _repository.AddAsync(dock2);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.Contains(result, d => d.DockName == "Dock A");
            Assert.Contains(result, d => d.DockName == "Dock B");
        }

        [Fact]
        public async Task GetByDockNameAsync_WithExistingName_ShouldReturnDock()
        {
            // Arrange
            var dock = new Dock("Dock C", "East Terminal", 280.0, 45.0, 13.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.GetByDockNameAsync("Dock C");

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Dock C", result.DockName);
        }

        [Fact]
        public async Task GetByDockNameAsync_WithNonExistingName_ShouldReturnNull()
        {
            // Act
            var result = await _repository.GetByDockNameAsync("NonExisting");

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task ExistsWithDockNameAsync_WithExistingName_ShouldReturnTrue()
        {
            // Arrange
            var dock = new Dock("Dock D", "West Terminal", 320.0, 55.0, 16.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.ExistsWithDockNameAsync("Dock D");

            // Assert
            Assert.True(result);
        }

        [Fact]
        public async Task ExistsWithDockNameAsync_WithNonExistingName_ShouldReturnFalse()
        {
            // Act
            var result = await _repository.ExistsWithDockNameAsync("NonExisting");

            // Assert
            Assert.False(result);
        }

        [Fact]
        public async Task UpdateAsync_WithModifiedDock_ShouldPersistChanges()
        {
            // Arrange
            var dock = new Dock("Dock E", "Original Location", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Act - Modify the dock
            dock.ChangeDockLocation("Updated Location");
            dock.ChangeLength(350.0);
            dock.ChangeMaxDraft(18.0);
            await _unitOfWork.CommitAsync();

            // Assert
            var updatedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.Equal("Updated Location", updatedDock.DockLocation);
            Assert.Equal(350.0, updatedDock.Length);
            Assert.Equal(18.0, updatedDock.MaxDraft);
        }

        [Fact]
        public async Task Remove_WithExistingDock_ShouldRemoveFromDatabase()
        {
            // Arrange
            var dock = new Dock("Dock F", "Temporary Dock", 200.0, 30.0, 10.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Act
            _repository.Remove(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var removedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.Null(removedDock);
        }

        #endregion

        #region Entity Framework Configuration Tests

        [Fact]
        public async Task Dock_WithAllProperties_ShouldPersistCorrectly()
        {
            // Arrange
            var dock = new Dock("Dock G", "Central Terminal", 400.0, 60.0, 20.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.NotNull(savedDock);
            Assert.Equal("Dock G", savedDock.DockName);
            Assert.Equal("Central Terminal", savedDock.DockLocation);
            Assert.Equal(400.0, savedDock.Length);
            Assert.Equal(60.0, savedDock.Depth);
            Assert.Equal(20.0, savedDock.MaxDraft);
        }

        [Fact]
        public async Task Dock_WithLongDockName_ShouldHandleMaxLength()
        {
            // Arrange
            var longName = new string('A', 100); // Assuming max length is 100
            var dock = new Dock(longName, "Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.Equal(longName, savedDock.DockName);
        }

        [Fact]
        public async Task Dock_WithLongDockLocation_ShouldHandleMaxLength()
        {
            // Arrange
            var longLocation = new string('B', 200); // Assuming max length is 200
            var dock = new Dock("Dock H", longLocation, 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.Equal(longLocation, savedDock.DockLocation);
        }

        #endregion

        #region Concurrency and Transaction Tests

        [Fact]
        public async Task AddMultipleDocks_InSameTransaction_ShouldAllPersist()
        {
            // Arrange
            var dock1 = new Dock("Dock I", "Terminal 1", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            var dock2 = new Dock("Dock J", "Terminal 2", 250.0, 40.0, 12.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            var dock3 = new Dock("Dock K", "Terminal 3", 280.0, 45.0, 13.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock1);
            await _repository.AddAsync(dock2);
            await _repository.AddAsync(dock3);
            await _unitOfWork.CommitAsync();

            // Assert
            var allDocks = await _repository.GetAllAsync();
            Assert.Equal(3, allDocks.Count);
            Assert.Contains(allDocks, d => d.DockName == "Dock I");
            Assert.Contains(allDocks, d => d.DockName == "Dock J");
            Assert.Contains(allDocks, d => d.DockName == "Dock K");
        }

        [Fact]
        public async Task ModifyDock_WithoutCommit_ShouldNotPersistChanges()
        {
            // Arrange
            var dock = new Dock("Dock L", "Original Location", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();
            var dockId = dock.Id;

            // Act - Modify without commit
            dock.ChangeDockLocation("New Location");
            // Not calling CommitAsync
            
            // Clear the context to force a fresh read from the database
            _context.ChangeTracker.Clear();

            // Assert
            var unchangedDock = await _repository.GetByIdAsync(dockId);
            Assert.Equal("Original Location", unchangedDock.DockLocation);
        }

        #endregion

        #region Error Handling Tests

        [Fact]
        public async Task AddDock_WithDuplicateName_ShouldAllowInInMemoryDatabase()
        {
            // Arrange
            var dock1 = new Dock("Dock M", "Location 1", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            var dock2 = new Dock("Dock M", "Location 2", 250.0, 40.0, 12.0, 
                new List<StorageArea>(), new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock1);
            await _repository.AddAsync(dock2);
            await _unitOfWork.CommitAsync();

            // Assert
            var allDocks = await _repository.GetAllAsync();
            var docksWithSameName = allDocks.FindAll(d => d.DockName == "Dock M");
            Assert.Equal(2, docksWithSameName.Count);
        }

        [Fact]
        public async Task ExistsWithDockNameExceptIdAsync_WithExistingNameAndDifferentId_ShouldReturnTrue()
        {
            // Arrange
            var dock = new Dock("Dock N", "Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            var differentId = new DockId(Guid.NewGuid());

            // Act
            var result = await _repository.ExistsWithDockNameExceptIdAsync("Dock N", differentId);

            // Assert
            Assert.True(result);
        }

        [Fact]
        public async Task ExistsWithDockNameExceptIdAsync_WithExistingNameAndSameId_ShouldReturnFalse()
        {
            // Arrange
            var dock = new Dock("Dock O", "Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType>(), null);
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.ExistsWithDockNameExceptIdAsync("Dock O", dock.Id);

            // Assert
            Assert.False(result);
        }

        #endregion

        #region Navigation Properties Tests

        [Fact]
        public async Task Dock_WithStorageAreas_ShouldPersistRelationships()
        {
            // Arrange
            var storageArea = new StorageArea("SA-001", 1000.0, 500.0, "North", StorageTypeEnum.Yard, new List<Dock>());
            var dock = new Dock("Dock P", "Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea> { storageArea }, new List<VesselType>(), null);

            // Act
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.NotNull(savedDock.StorageAreas);
            Assert.Single(savedDock.StorageAreas);
        }

        [Fact]
        public async Task Dock_WithVesselTypes_ShouldPersistRelationships()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Large container", 20000.0, constraints);
            var dock = new Dock("Dock Q", "Terminal", 300.0, 50.0, 15.0, 
                new List<StorageArea>(), new List<VesselType> { vesselType }, null);

            // Act
            await _repository.AddAsync(dock);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedDock = await _repository.GetByIdAsync(dock.Id);
            Assert.NotNull(savedDock.VesselTypes);
            Assert.Single(savedDock.VesselTypes);
        }

        #endregion

        public void Dispose()
        {
            _context?.Dispose();
        }
    }
}
