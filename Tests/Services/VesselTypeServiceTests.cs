using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Shared;

namespace Tests.Services
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = agregado e 2 ou + camadas
    /// Testa o VesselTypeService com repository mockado
    /// </summary>
    public class VesselTypeServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<IVesselTypeRepository> _mockRepository;
        private readonly VesselTypeService _service;

        public VesselTypeServiceTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockRepository = new Mock<IVesselTypeRepository>();
            _service = new VesselTypeService(_mockUnitOfWork.Object, _mockRepository.Object);
        }

        #region GetAllAsync Tests

        [Fact]
        public async Task GetAllAsync_WithExistingVesselTypes_ShouldReturnAllAsDto()
        {
            // Arrange
            var constraints1 = new OperationalConstraints(24, 22, 10);
            var constraints2 = new OperationalConstraints(20, 18, 8);
            
            var vesselType1 = new VesselType("Container Ship", "Large container", 20000.0, constraints1);
            var vesselType2 = new VesselType("Bulk Carrier", "Dry bulk", 15000.0, constraints2);
            
            var vesselTypes = new List<VesselType> { vesselType1, vesselType2 };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vesselTypes);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.Contains(result, dto => dto.VesselTypeName == "Container Ship");
            Assert.Contains(result, dto => dto.VesselTypeName == "Bulk Carrier");
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetAllAsync_WithNoVesselTypes_ShouldReturnEmptyList()
        {
            // Arrange
            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<VesselType>());

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Empty(result);
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        #endregion

        #region GetByIdAsync Tests

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnDto()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Large container", 20000.0, constraints);
            var vesselTypeId = vesselType.Id;

            _mockRepository.Setup(r => r.GetByIdAsync(vesselTypeId)).ReturnsAsync(vesselType);

            // Act
            var result = await _service.GetByIdAsync(vesselTypeId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(vesselType.Id.AsGuid(), result.Id);
            Assert.Equal(vesselType.VesselTypeName, result.VesselTypeName);
            Assert.Equal(vesselType.VesselTypeDescription, result.VesselTypeDescription);
            Assert.Equal(vesselType.VesselCapacityTEU, result.VesselCapacityTEU);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselTypeId), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var vesselTypeId = new VesselTypeId(Guid.NewGuid());
            _mockRepository.Setup(r => r.GetByIdAsync(vesselTypeId)).ReturnsAsync((VesselType)null);

            // Act
            var result = await _service.GetByIdAsync(vesselTypeId);

            // Assert
            Assert.Null(result);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselTypeId), Times.Once);
        }

        #endregion

        #region AddAsync Tests

        [Fact]
        public async Task AddAsync_WithValidDto_ShouldCreateAndReturnVesselType()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var dto = new CreatingVesselTypeDto("Container Ship", "Large container vessel", 20000.0, constraints);

            _mockRepository.Setup(r => r.ExistsWithNameAsync(dto.VesselTypeName)).ReturnsAsync(false);
            _mockRepository.Setup(r => r.AddAsync(It.IsAny<VesselType>())).ReturnsAsync((VesselType vt) => vt);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.VesselTypeName, result.VesselTypeName);
            Assert.Equal(dto.VesselTypeDescription, result.VesselTypeDescription);
            Assert.Equal(dto.VesselCapacityTEU, result.VesselCapacityTEU);
            Assert.Equal(dto.OperationalConstraints.MaxRows, result.OperationalConstraints.MaxRows);

            _mockRepository.Verify(r => r.ExistsWithNameAsync(dto.VesselTypeName), Times.Once);
            _mockRepository.Verify(r => r.AddAsync(It.IsAny<VesselType>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddAsync_WithDuplicateName_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var dto = new CreatingVesselTypeDto("Container Ship", "New description", 20000.0, constraints);

            _mockRepository.Setup(r => r.ExistsWithNameAsync(dto.VesselTypeName)).ReturnsAsync(true);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _service.AddAsync(dto));

            Assert.Equal("A vessel type with name 'Container Ship' already exists.", exception.Message);
            _mockRepository.Verify(r => r.ExistsWithNameAsync(dto.VesselTypeName), Times.Once);
            _mockRepository.Verify(r => r.AddAsync(It.IsAny<VesselType>()), Times.Never);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task AddAsync_WithNullDto_ShouldThrowNullReferenceException()
        {
            // Act & Assert
            await Assert.ThrowsAsync<NullReferenceException>(() => _service.AddAsync(null));
        }

        #endregion

        #region UpdateAsync Tests

        [Fact]
        public async Task UpdateAsync_WithValidDto_ShouldUpdateAndReturnVesselType()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Original description", 20000.0, constraints);
            var vesselTypeId = vesselType.Id.AsGuid();

            var updatedConstraints = new OperationalConstraints(26, 24, 12);
            var dto = new VesselTypeDto
            {
                Id = vesselTypeId,
                VesselTypeName = "Updated Container Ship",
                VesselTypeDescription = "Updated description",
                VesselCapacityTEU = 25000.0,
                OperationalConstraints = updatedConstraints
            };

            _mockRepository.Setup(r => r.GetByIdAsync(new VesselTypeId(vesselTypeId))).ReturnsAsync(vesselType);
            _mockRepository.Setup(r => r.ExistsWithNameExceptIdAsync(dto.VesselTypeName, vesselType.Id)).ReturnsAsync(false);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync(vesselTypeId, dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.VesselTypeName, result.VesselTypeName);
            Assert.Equal(dto.VesselTypeDescription, result.VesselTypeDescription);
            Assert.Equal(dto.VesselCapacityTEU, result.VesselCapacityTEU);

            _mockRepository.Verify(r => r.GetByIdAsync(new VesselTypeId(vesselTypeId)), Times.Once);
            _mockRepository.Verify(r => r.ExistsWithNameExceptIdAsync(dto.VesselTypeName, vesselType.Id), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var id = Guid.NewGuid();
            var constraints = new OperationalConstraints(24, 22, 10);
            var dto = new VesselTypeDto
            {
                Id = id,
                VesselTypeName = "Container Ship",
                VesselTypeDescription = "Description",
                VesselCapacityTEU = 20000.0,
                OperationalConstraints = constraints
            };

            _mockRepository.Setup(r => r.GetByIdAsync(new VesselTypeId(id))).ReturnsAsync((VesselType)null);

            // Act
            var result = await _service.UpdateAsync(id, dto);

            // Assert
            Assert.Null(result);
            _mockRepository.Verify(r => r.GetByIdAsync(new VesselTypeId(id)), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateAsync_WithDuplicateName_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Description", 20000.0, constraints);
            var id = vesselType.Id.AsGuid();
            
            var dto = new VesselTypeDto
            {
                Id = id,
                VesselTypeName = "Bulk Carrier", // Same name as existing
                VesselTypeDescription = "Updated description",
                VesselCapacityTEU = 22000.0,
                OperationalConstraints = constraints
            };

            _mockRepository.Setup(r => r.GetByIdAsync(new VesselTypeId(id))).ReturnsAsync(vesselType);
            _mockRepository.Setup(r => r.ExistsWithNameExceptIdAsync("Bulk Carrier", vesselType.Id)).ReturnsAsync(true);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _service.UpdateAsync(id, dto));

            Assert.Equal("A vessel type with name 'Bulk Carrier' already exists.", exception.Message);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        #endregion

        #region SearchAsync Tests

        [Fact]
        public async Task SearchAsync_WithNameFilter_ShouldReturnFilteredResults()
        {
            // Arrange
            var constraints1 = new OperationalConstraints(24, 22, 10);
            var constraints2 = new OperationalConstraints(20, 18, 8);
            
            var vesselType1 = new VesselType("Container Ship", "Large container", 20000.0, constraints1);
            var vesselType2 = new VesselType("Bulk Carrier", "Dry bulk", 15000.0, constraints2);
            
            var allVesselTypes = new List<VesselType> { vesselType1, vesselType2 };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(allVesselTypes);

            // Act
            var result = await _service.SearchAsync("Container", null);

            // Assert
            Assert.Single(result);
            Assert.Contains(result, dto => dto.VesselTypeName == "Container Ship");
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task SearchAsync_WithDescriptionFilter_ShouldReturnFilteredResults()
        {
            // Arrange
            var constraints1 = new OperationalConstraints(24, 22, 10);
            var constraints2 = new OperationalConstraints(20, 18, 8);
            
            var vesselType1 = new VesselType("Container Ship", "Large container", 20000.0, constraints1);
            var vesselType2 = new VesselType("Bulk Carrier", "Dry bulk", 15000.0, constraints2);
            
            var allVesselTypes = new List<VesselType> { vesselType1, vesselType2 };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(allVesselTypes);

            // Act
            var result = await _service.SearchAsync(null, "bulk");

            // Assert
            Assert.Single(result);
            Assert.Contains(result, dto => dto.VesselTypeName == "Bulk Carrier");
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        #endregion

        #region DeleteAsync Tests

        [Fact]
        public async Task DeleteAsync_WithExistingId_ShouldDeleteVesselType()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Description", 20000.0, constraints);
            var vesselTypeId = vesselType.Id;

            _mockRepository.Setup(r => r.GetByIdAsync(vesselTypeId)).ReturnsAsync(vesselType);
            _mockRepository.Setup(r => r.Remove(vesselType));
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.DeleteAsync(vesselTypeId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(vesselType.Id.AsGuid(), result.Id);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselTypeId), Times.Once);
            _mockRepository.Verify(r => r.Remove(vesselType), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task DeleteAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var vesselTypeId = new VesselTypeId(Guid.NewGuid());
            _mockRepository.Setup(r => r.GetByIdAsync(vesselTypeId)).ReturnsAsync((VesselType)null);

            // Act
            var result = await _service.DeleteAsync(vesselTypeId);

            // Assert
            Assert.Null(result);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselTypeId), Times.Once);
            _mockRepository.Verify(r => r.Remove(It.IsAny<VesselType>()), Times.Never);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        #endregion

        #region Error Handling Tests

        [Fact]
        public async Task AddAsync_WhenRepositoryThrows_ShouldPropagateException()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var dto = new CreatingVesselTypeDto("Container Ship", "Description", 20000.0, constraints);

            _mockRepository.Setup(r => r.GetByNameAsync(dto.VesselTypeName)).ReturnsAsync((VesselType)null);
            _mockRepository.Setup(r => r.AddAsync(It.IsAny<VesselType>()))
                .ThrowsAsync(new InvalidOperationException("Database error"));

            // Act & Assert
            await Assert.ThrowsAsync<InvalidOperationException>(() => _service.AddAsync(dto));
        }

        [Fact]
        public async Task UpdateAsync_WhenUnitOfWorkThrows_ShouldPropagateException()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Description", 20000.0, constraints);
            var dto = new VesselTypeDto
            {
                Id = vesselType.Id.AsGuid(),
                VesselTypeName = "Updated Name",
                VesselTypeDescription = "Updated Description",
                VesselCapacityTEU = 22000.0,
                OperationalConstraints = constraints
            };

            _mockRepository.Setup(r => r.GetByIdAsync(vesselType.Id)).ReturnsAsync(vesselType);
            _mockRepository.Setup(r => r.GetByNameAsync(dto.VesselTypeName)).ReturnsAsync((VesselType)null);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ThrowsAsync(new InvalidOperationException("Commit failed"));

            // Act & Assert
            await Assert.ThrowsAsync<InvalidOperationException>(() => _service.UpdateAsync(dto.Id, dto));
        }

        #endregion

        #region Business Logic Tests

        [Fact]
        public async Task AddAsync_ShouldValidateOperationalConstraints()
        {
            // Arrange
            var invalidConstraints = new OperationalConstraints(0, -1, 5); // Invalid values
            var dto = new CreatingVesselTypeDto("Container Ship", "Description", 20000.0, invalidConstraints);

            _mockRepository.Setup(r => r.GetByNameAsync(dto.VesselTypeName)).ReturnsAsync((VesselType)null);

            // Act & Assert
            // The VesselType constructor should validate constraints and throw ArgumentException
            await Assert.ThrowsAsync<ArgumentException>(() => _service.AddAsync(dto));
        }

        [Fact]
        public async Task UpdateAsync_WithSameName_ShouldNotThrowDuplicateException()
        {
            // Arrange
            var constraints = new OperationalConstraints(24, 22, 10);
            var vesselType = new VesselType("Container Ship", "Original description", 20000.0, constraints);
            
            var dto = new VesselTypeDto
            {
                Id = vesselType.Id.AsGuid(),
                VesselTypeName = "Container Ship", // Same name as original
                VesselTypeDescription = "Updated description",
                VesselCapacityTEU = 22000.0,
                OperationalConstraints = constraints
            };

            _mockRepository.Setup(r => r.GetByIdAsync(vesselType.Id)).ReturnsAsync(vesselType);
            _mockRepository.Setup(r => r.ExistsWithNameExceptIdAsync(dto.VesselTypeName, vesselType.Id)).ReturnsAsync(false);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync(dto.Id, dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.VesselTypeDescription, result.VesselTypeDescription);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        #endregion
    }
}