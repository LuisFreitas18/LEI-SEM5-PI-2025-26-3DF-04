using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Shared;

namespace Tests.Services
{
    public class VesselServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<IVesselRepository> _mockRepository;
        private readonly VesselService _service;

        private readonly VesselTypeId _validVesselTypeId = new VesselTypeId(Guid.NewGuid());
        private readonly VesselPersonnel _validCaptain = new VesselPersonnel("Captain Smith", "Master");
        private readonly List<VesselPersonnel> _validCrew = new List<VesselPersonnel>
        {
            new VesselPersonnel("John Doe", "Engineer"),
            new VesselPersonnel("Jane Smith", "Officer")
        };

        public VesselServiceTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockRepository = new Mock<IVesselRepository>();
            _service = new VesselService(_mockUnitOfWork.Object, _mockRepository.Object);
        }

        #region GetAllAsync Tests

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllVessels()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Vessel 1", "9074729"),
                CreateValidVessel("Vessel 2", "9074729")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.Equal("Vessel 1", result[0].VesselName);
            Assert.Equal("Vessel 2", result[1].VesselName);
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetAllAsync_WithEmptyRepository_ShouldReturnEmptyList()
        {
            // Arrange
            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<Vessel>());

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Empty(result);
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        #endregion

        #region GetByIdAsync Tests

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnVessel()
        {
            // Arrange
            var vesselId = new VesselId(Guid.NewGuid());
            var vessel = CreateValidVessel("Test Vessel", "9074729");
            typeof(Vessel).GetProperty("Id")?.SetValue(vessel, vesselId);

            _mockRepository.Setup(r => r.GetByIdAsync(vesselId)).ReturnsAsync(vessel);

            // Act
            var result = await _service.GetByIdAsync(vesselId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Test Vessel", result.VesselName);
            Assert.Equal("9074729", result.IMONumber);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselId), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var vesselId = new VesselId(Guid.NewGuid());
            _mockRepository.Setup(r => r.GetByIdAsync(vesselId)).ReturnsAsync((Vessel)null);

            // Act
            var result = await _service.GetByIdAsync(vesselId);

            // Assert
            Assert.Null(result);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselId), Times.Once);
        }

        #endregion

        #region AddAsync Tests

        [Fact]
        public async Task AddAsync_WithValidData_ShouldCreateVessel()
        {
            // Arrange
            var dto = new CreatingVesselDto
            {
                VesselName = "New Vessel",
                IMONumber = "9074729",
                Owner = "Test Owner",
                Captain = _validCaptain,
                Crew = _validCrew,
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = _validVesselTypeId.AsGuid()
            };

            _mockRepository.Setup(r => r.ExistsWithIMONumberAsync(dto.IMONumber)).ReturnsAsync(false);
            _mockRepository.Setup(r => r.AddAsync(It.IsAny<Vessel>())).ReturnsAsync((Vessel v) => v);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(dto.VesselName, result.VesselName);
            Assert.Equal(dto.IMONumber, result.IMONumber);
            Assert.Equal(dto.Owner, result.Owner);
            
            _mockRepository.Verify(r => r.ExistsWithIMONumberAsync(dto.IMONumber), Times.Once);
            _mockRepository.Verify(r => r.AddAsync(It.IsAny<Vessel>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddAsync_WithDuplicateIMO_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var dto = new CreatingVesselDto
            {
                VesselName = "New Vessel",
                IMONumber = "9074729",
                Owner = "Test Owner",
                Captain = _validCaptain,
                Crew = _validCrew,
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = _validVesselTypeId.AsGuid()
            };

            _mockRepository.Setup(r => r.ExistsWithIMONumberAsync(dto.IMONumber)).ReturnsAsync(true);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _service.AddAsync(dto));

            Assert.Contains("already exists", exception.Message);
            _mockRepository.Verify(r => r.ExistsWithIMONumberAsync(dto.IMONumber), Times.Once);
            _mockRepository.Verify(r => r.AddAsync(It.IsAny<Vessel>()), Times.Never);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task AddAsync_WithInvalidIMO_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var dto = new CreatingVesselDto
            {
                VesselName = "New Vessel",
                IMONumber = "1234568", // Invalid check digit
                Owner = "Test Owner",
                Captain = _validCaptain,
                Crew = _validCrew,
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = _validVesselTypeId.AsGuid()
            };

            _mockRepository.Setup(r => r.ExistsWithIMONumberAsync(dto.IMONumber)).ReturnsAsync(false);

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.AddAsync(dto));
        }

        #endregion

        #region UpdateAsync Tests

        [Fact]
        public async Task UpdateAsync_WithExistingVessel_ShouldUpdateVessel()
        {
            // Arrange
            var vesselId = Guid.NewGuid();
            var existingVessel = CreateValidVessel("Old Name", "9074729");
            typeof(Vessel).GetProperty("Id")?.SetValue(existingVessel, new VesselId(vesselId));

            var dto = new CreatingVesselDto
            {
                VesselName = "Updated Name",
                IMONumber = "9074729",
                Owner = "Updated Owner",
                Captain = new VesselPersonnel("New Captain", "Master"),
                Crew = new List<VesselPersonnel> { new VesselPersonnel("New Crew", "Engineer") },
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = _validVesselTypeId.AsGuid()
            };

            _mockRepository.Setup(r => r.GetByIdAsync(new VesselId(vesselId))).ReturnsAsync(existingVessel);
            _mockRepository.Setup(r => r.ExistsWithIMONumberExceptIdAsync(dto.IMONumber, existingVessel.Id)).ReturnsAsync(false);

            // Act
            var result = await _service.UpdateAsync(vesselId, dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Updated Name", result.VesselName);
            Assert.Equal("9074729", result.IMONumber);
            Assert.Equal("Updated Owner", result.Owner);

            _mockRepository.Verify(r => r.GetByIdAsync(new VesselId(vesselId)), Times.Once);
            _mockRepository.Verify(r => r.ExistsWithIMONumberExceptIdAsync(dto.IMONumber, existingVessel.Id), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingVessel_ShouldReturnNull()
        {
            // Arrange
            var vesselId = Guid.NewGuid();
            var dto = new CreatingVesselDto { VesselName = "Updated Name", IMONumber = "9074729", Owner = "Updated Owner", Captain = new VesselPersonnel("New Captain", "Master"), Crew = new List<VesselPersonnel> { new VesselPersonnel("New Crew", "Engineer") }, SafetyCrew = new List<VesselPersonnel>(), VesselTypeId = _validVesselTypeId.AsGuid() };

            _mockRepository.Setup(r => r.GetByIdAsync(new VesselId(vesselId))).ReturnsAsync((Vessel)null);

            // Act
            var result = await _service.UpdateAsync(vesselId, dto);

            // Assert
            Assert.Null(result);
            _mockRepository.Verify(r => r.GetByIdAsync(new VesselId(vesselId)), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateAsync_WithDuplicateIMO_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselId = Guid.NewGuid();
            var existingVessel = CreateValidVessel("Test Vessel", "9074729");
            typeof(Vessel).GetProperty("Id")?.SetValue(existingVessel, new VesselId(vesselId));

            var dto = new CreatingVesselDto
            {
                VesselName = "Test Vessel",
                IMONumber = "9074729", // Different IMO
                Owner = "Test Owner",
                Captain = _validCaptain,
                Crew = _validCrew,
                SafetyCrew = new List<VesselPersonnel>(),
                VesselTypeId = _validVesselTypeId.AsGuid()
            };

            _mockRepository.Setup(r => r.GetByIdAsync(new VesselId(vesselId))).ReturnsAsync(existingVessel);
            _mockRepository.Setup(r => r.ExistsWithIMONumberExceptIdAsync(dto.IMONumber, existingVessel.Id)).ReturnsAsync(true);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _service.UpdateAsync(vesselId, dto));

            Assert.Contains("already exists", exception.Message);
            _mockRepository.Verify(r => r.ExistsWithIMONumberExceptIdAsync(dto.IMONumber, existingVessel.Id), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        #endregion

        #region DeleteAsync Tests

        [Fact]
        public async Task DeleteAsync_WithExistingVessel_ShouldDeleteVessel()
        {
            // Arrange
            var vesselId = new VesselId(Guid.NewGuid());
            var vessel = CreateValidVessel("Test Vessel", "9074729");

            _mockRepository.Setup(r => r.GetByIdAsync(vesselId)).ReturnsAsync(vessel);

            // Act
            var result = await _service.DeleteAsync(vesselId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Test Vessel", result.VesselName);

            _mockRepository.Verify(r => r.GetByIdAsync(vesselId), Times.Once);
            _mockRepository.Verify(r => r.Remove(vessel), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task DeleteAsync_WithNonExistingVessel_ShouldThrowArgumentException()
        {
            // Arrange
            var vesselId = new VesselId(Guid.NewGuid());
            _mockRepository.Setup(r => r.GetByIdAsync(vesselId)).ReturnsAsync((Vessel)null);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<ArgumentException>(() => _service.DeleteAsync(vesselId));

            Assert.Contains("not found", exception.Message);
            _mockRepository.Verify(r => r.GetByIdAsync(vesselId), Times.Once);
            _mockRepository.Verify(r => r.Remove(It.IsAny<Vessel>()), Times.Never);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        #endregion

        #region SearchAsync Tests

        [Fact]
        public async Task SearchAsync_WithVesselNameFilter_ShouldReturnFilteredResults()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Atlantic Explorer", "9074729"),
                CreateValidVessel("Pacific Star", "9074729"),
                CreateValidVessel("Atlantic Queen", "9876543")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync(null, "Atlantic", null);

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, v => Assert.Contains("Atlantic", v.VesselName));
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task SearchAsync_WithIMOFilter_ShouldReturnFilteredResults()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Vessel 1", "9074729"),
                CreateValidVessel("Vessel 2", "9074729"),
                CreateValidVessel("Vessel 3", "9876543")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync("907", null, null);

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, v => Assert.Contains("907", v.IMONumber));
        }

        [Fact]
        public async Task SearchAsync_WithOwnerFilter_ShouldReturnFilteredResults()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Vessel 1", "9074729", "Maersk Line"),
                CreateValidVessel("Vessel 2", "9074729", "MSC Company"),
                CreateValidVessel("Vessel 3", "9876543", "Maersk Shipping")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync(null, null, "Maersk");

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, v => Assert.Contains("Maersk", v.Owner));
        }

        [Fact]
        public async Task SearchAsync_WithMultipleFilters_ShouldReturnFilteredResults()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Atlantic Explorer", "9074729", "Maersk Line"),
                CreateValidVessel("Pacific Star", "9074729", "MSC Company"),
                CreateValidVessel("Atlantic Queen", "9074729", "Maersk Shipping")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync("907", "Atlantic", "Maersk");

            // Assert
            Assert.Equal(2, result.Count);
            Assert.All(result, v => 
            {
                Assert.Contains("907", v.IMONumber);
                Assert.Contains("Atlantic", v.VesselName);
                Assert.Contains("Maersk", v.Owner);
            });
        }

        [Fact]
        public async Task SearchAsync_WithNoFilters_ShouldReturnAllVessels()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Vessel 1", "9074729"),
                CreateValidVessel("Vessel 2", "9074729")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync(null, null, null);

            // Assert
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task SearchAsync_WithEmptyStrings_ShouldReturnAllVessels()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Vessel 1", "9074729"),
                CreateValidVessel("Vessel 2", "9074729")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync("", "", "");

            // Assert
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task SearchAsync_WithWhitespaceFilters_ShouldReturnAllVessels()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Vessel 1", "9074729"),
                CreateValidVessel("Vessel 2", "9074729")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync("   ", "   ", "   ");

            // Assert
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task SearchAsync_WithNoMatches_ShouldReturnEmptyList()
        {
            // Arrange
            var vessels = new List<Vessel>
            {
                CreateValidVessel("Atlantic Explorer", "9074729", "Maersk Line"),
                CreateValidVessel("Pacific Star", "9074729", "MSC Company")
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(vessels);

            // Act
            var result = await _service.SearchAsync(null, "NonExistentVessel", null);

            // Assert
            Assert.Empty(result);
        }

        #endregion

        #region Helper Methods

        private Vessel CreateValidVessel(string name, string imo, string owner = "Test Owner")
        {
            return new Vessel(
                name,
                imo,
                owner,
                _validCaptain,
                _validCrew,
                null,
                _validVesselTypeId
            );
        }

        #endregion
    }
}
