using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Shared;
using PortManagement.Infrastructure;
using PortManagement.Infrastructure.Vessels.VesselTypes;
using PortManagement.Infrastructure.Shared;

namespace Tests.Integration
{
    public class VesselTypeIntegrationTests : IDisposable
    {
        private readonly PortManagementDbContext _context;
        private readonly VesselTypeRepository _repository;
        private readonly UnitOfWork _unitOfWork;

        public VesselTypeIntegrationTests()
        {
            var services = new ServiceCollection();
            services.AddDbContext<PortManagementDbContext>(opt =>
                opt.UseInMemoryDatabase("VesselTypeIntegrationTestDb" + Guid.NewGuid().ToString()));

            var serviceProvider = services.BuildServiceProvider();
            _context = serviceProvider.GetRequiredService<PortManagementDbContext>();
            _repository = new VesselTypeRepository(_context);
            _unitOfWork = new UnitOfWork(_context);
        }

        #region Repository Tests

        [Fact]
        public async Task AddAsync_WithValidVesselType_ShouldPersistToDatabase()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Large container vessel", 20000.0, constraints);

            // Act
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedVesselType = await _repository.GetByIdAsync(vesselType.Id);
            Assert.NotNull(savedVesselType);
            Assert.Equal(vesselType.VesselTypeName, savedVesselType.VesselTypeName);
            Assert.Equal(vesselType.VesselTypeDescription, savedVesselType.VesselTypeDescription);
            Assert.Equal(vesselType.VesselCapacityTEU, savedVesselType.VesselCapacityTEU);
            Assert.Equal(vesselType.OperationalConstraints.MaxRows, savedVesselType.OperationalConstraints.MaxRows);
        }

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnVesselType()
        {
            // Arrange
            var constraints = new OperationalConstraints(20, 18, 8);
            var vesselType = new VesselType("Bulk Carrier", "Dry bulk carrier", 15000.0, constraints);
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.GetByIdAsync(vesselType.Id);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(vesselType.Id, result.Id);
            Assert.Equal(vesselType.VesselTypeName, result.VesselTypeName);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var nonExistingId = new VesselTypeId(Guid.NewGuid());

            // Act
            var result = await _repository.GetByIdAsync(nonExistingId);

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task GetAllAsync_WithMultipleVesselTypes_ShouldReturnAll()
        {
            // Arrange
            var constraints1 = new OperationalConstraints(24, 22, 10);
            var constraints2 = new OperationalConstraints(20, 18, 8);
            var vesselType1 = new VesselType("Container Ship", "Large container", 20000.0, constraints1);
            var vesselType2 = new VesselType("Bulk Carrier", "Dry bulk", 15000.0, constraints2);

            await _repository.AddAsync(vesselType1);
            await _repository.AddAsync(vesselType2);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.Contains(result, vt => vt.VesselTypeName == "Container Ship");
            Assert.Contains(result, vt => vt.VesselTypeName == "Bulk Carrier");
        }

        [Fact]
        public async Task GetByNameAsync_WithExistingName_ShouldReturnVesselType()
        {
            // Arrange
            var constraints = new OperationalConstraints(18, 16, 6);
            var vesselType = new VesselType("Tanker", "Oil tanker vessel", 12000.0, constraints);
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _repository.GetByNameAsync("Tanker");

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Tanker", result.VesselTypeName);
        }

        [Fact]
        public async Task GetByNameAsync_WithNonExistingName_ShouldReturnNull()
        {
            // Act
            var result = await _repository.GetByNameAsync("NonExisting");

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task UpdateAsync_WithModifiedVesselType_ShouldPersistChanges()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Original description", 20000.0, constraints);
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Act - Modify the vessel type
            vesselType.ChangeVesselTypeDescription("Updated description");
            vesselType.ChangeVesselCapacityTEU(25000.0);
            await _unitOfWork.CommitAsync();

            // Assert
            var updatedVesselType = await _repository.GetByIdAsync(vesselType.Id);
            Assert.Equal("Updated description", updatedVesselType.VesselTypeDescription);
            Assert.Equal(25000.0, updatedVesselType.VesselCapacityTEU);
        }

        [Fact]
        public async Task Remove_WithExistingVesselType_ShouldRemoveFromDatabase()
        {
            // Arrange
            var constraints = new OperationalConstraints(16, 14, 6);
            var vesselType = new VesselType("Ferry", "Passenger ferry", 5000.0, constraints);
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Act
            _repository.Remove(vesselType);
            await _unitOfWork.CommitAsync();

            // Assert
            var removedVesselType = await _repository.GetByIdAsync(vesselType.Id);
            Assert.Null(removedVesselType);
        }

        #endregion

        #region Entity Framework Configuration Tests

        [Fact]
        public async Task VesselType_WithOperationalConstraints_ShouldPersistComplexType()
        {
            // Arrange
            var constraints = new OperationalConstraints(30, 28, 12);
            var vesselType = new VesselType("Ultra Large Container", "ULCV", 24000.0, constraints);

            // Act
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedVesselType = await _repository.GetByIdAsync(vesselType.Id);
            Assert.NotNull(savedVesselType.OperationalConstraints);
            Assert.Equal(30, savedVesselType.OperationalConstraints.MaxRows);
            Assert.Equal(28, savedVesselType.OperationalConstraints.MaxBays);
            Assert.Equal(12, savedVesselType.OperationalConstraints.MaxTiers);
        }

        [Fact]
        public async Task VesselType_WithLongDescription_ShouldHandleMaxLength()
        {
            // Arrange
            var longDescription = new string('A', 500); // Maximum allowed length
            var constraints = new OperationalConstraints(20, 18, 8);
            var vesselType = new VesselType("Test Ship", longDescription, 15000.0, constraints);

            // Act
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedVesselType = await _repository.GetByIdAsync(vesselType.Id);
            Assert.Equal(longDescription, savedVesselType.VesselTypeDescription);
        }

        [Fact]
        public async Task VesselType_WithNullDescription_ShouldPersistNull()
        {
            // Arrange
            var constraints = new OperationalConstraints(22, 20, 9);
            var vesselType = new VesselType("Test Ship", null, 18000.0, constraints);

            // Act
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            // Assert
            var savedVesselType = await _repository.GetByIdAsync(vesselType.Id);
            Assert.Null(savedVesselType.VesselTypeDescription);
        }

        #endregion

        #region Concurrency and Transaction Tests

        [Fact]
        public async Task AddMultipleVesselTypes_InSameTransaction_ShouldAllPersist()
        {
            // Arrange
            var constraints1 = new OperationalConstraints(24, 22, 10);
            var constraints2 = new OperationalConstraints(20, 18, 8);
            var constraints3 = new OperationalConstraints(16, 14, 6);

            var vesselType1 = new VesselType("Container Ship", "Large container", 20000.0, constraints1);
            var vesselType2 = new VesselType("Bulk Carrier", "Dry bulk", 15000.0, constraints2);
            var vesselType3 = new VesselType("Tanker", "Oil tanker", 12000.0, constraints3);

            // Act
            await _repository.AddAsync(vesselType1);
            await _repository.AddAsync(vesselType2);
            await _repository.AddAsync(vesselType3);
            await _unitOfWork.CommitAsync();

            // Assert
            var allVesselTypes = await _repository.GetAllAsync();
            Assert.Equal(3, allVesselTypes.Count);
        }

        [Fact]
        public async Task ModifyVesselType_WithoutCommit_ShouldNotPersistChanges()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Original", 20000.0, constraints);
            await _repository.AddAsync(vesselType);
            await _unitOfWork.CommitAsync();

            var originalDescription = vesselType.VesselTypeDescription;

            // Act - Modify without committing
            vesselType.ChangeVesselTypeDescription("Modified but not committed");

            // Assert - Changes should not be persisted
            var reloadedVesselType = await _context.VesselTypes.AsNoTracking()
                .FirstOrDefaultAsync(vt => vt.Id == vesselType.Id);
            Assert.Equal(originalDescription, reloadedVesselType.VesselTypeDescription);
        }

        #endregion

        #region Error Handling Tests

        [Fact]
        public async Task AddVesselType_WithDuplicateName_ShouldAllowInInMemoryDatabase()
        {
            // Arrange
            var constraints1 = new OperationalConstraints(24, 22, 10);
            var constraints2 = new OperationalConstraints(20, 18, 8);
            var vesselType1 = new VesselType("Duplicate Name", "First vessel", 20000.0, constraints1);
            var vesselType2 = new VesselType("Duplicate Name", "Second vessel", 15000.0, constraints2);

            // Act
            await _repository.AddAsync(vesselType1);
            await _unitOfWork.CommitAsync();

            await _repository.AddAsync(vesselType2);
            await _unitOfWork.CommitAsync(); // InMemoryDatabase allows duplicates

            // Assert - Both should be saved (InMemoryDatabase doesn't enforce unique constraints)
            var allVesselTypes = await _repository.GetAllAsync();
            var duplicateNames = allVesselTypes.FindAll(vt => vt.VesselTypeName == "Duplicate Name");
            Assert.Equal(2, duplicateNames.Count);
        }

        #endregion

        public void Dispose()
        {
            _context?.Dispose();
        }
    }
}