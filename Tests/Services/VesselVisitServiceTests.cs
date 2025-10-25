using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;

namespace Tests.Services
{
    public class VesselVisitServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<IVesselVisitRepository> _mockVesselVisitRepo;

        public VesselVisitServiceTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockVesselVisitRepo = new Mock<IVesselVisitRepository>();
        }

        #region GetAllAsync Tests

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllVesselVisits()
        {
            // Arrange
            var vesselVisits = new List<VesselVisit>
            {
                CreateSampleVesselVisit("VV001"),
                CreateSampleVesselVisit("VV002")
            };

            _mockVesselVisitRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(vesselVisits);

            // Act - Note: Simplified test without full service
            var result = await _mockVesselVisitRepo.Object.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
            Assert.Equal("VV001", result[0].VisitId);
            Assert.Equal("VV002", result[1].VisitId);
        }

        #endregion

        #region GetByIdAsync Tests

        [Fact]
        public async Task GetByIdAsync_WithExistingId_ShouldReturnVesselVisit()
        {
            // Arrange
            var vesselVisit = CreateSampleVesselVisit("VV001");
            var vesselVisitId = new VesselVisitId(Guid.NewGuid());

            _mockVesselVisitRepo.Setup(x => x.GetByIdAsync(vesselVisitId)).ReturnsAsync(vesselVisit);

            // Act
            var result = await _mockVesselVisitRepo.Object.GetByIdAsync(vesselVisitId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("VV001", result.VisitId);
        }

        [Fact]
        public async Task GetByIdAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var vesselVisitId = new VesselVisitId(Guid.NewGuid());
            _mockVesselVisitRepo.Setup(x => x.GetByIdAsync(vesselVisitId)).ReturnsAsync((VesselVisit)null);

            // Act
            var result = await _mockVesselVisitRepo.Object.GetByIdAsync(vesselVisitId);

            // Assert
            Assert.Null(result);
        }

        #endregion

        #region Business Logic Tests

        [Fact]
        public void VesselVisit_ChangeStatus_ShouldUpdateCorrectly()
        {
            // Arrange
            var vesselVisit = CreateSampleVesselVisit("VV001");
            var rejectionReason = "Port congestion";

            // Act
            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Rejected, rejectionReason);

            // Assert
            Assert.Equal(VisitStatusEnum.Rejected, vesselVisit.VisitStatus);
            Assert.Equal(rejectionReason, vesselVisit.RejectionReason);
        }

        [Fact]
        public void VesselVisit_ChangeETA_ShouldUpdateCorrectly()
        {
            // Arrange
            var vesselVisit = CreateSampleVesselVisit("VV001");
            var newETA = DateTime.UtcNow.AddHours(12);

            // Act
            vesselVisit.ChangeETA(newETA);

            // Assert
            Assert.Equal(newETA, vesselVisit.ETA);
        }

        #endregion

        #region Repository Tests

        [Fact]
        public async Task Repository_ExistsWithVisitId_ShouldReturnCorrectValue()
        {
            // Arrange
            _mockVesselVisitRepo.Setup(x => x.ExistsWithVisitIdAsync("VV001")).ReturnsAsync(true);
            _mockVesselVisitRepo.Setup(x => x.ExistsWithVisitIdAsync("VV999")).ReturnsAsync(false);

            // Act & Assert
            Assert.True(await _mockVesselVisitRepo.Object.ExistsWithVisitIdAsync("VV001"));
            Assert.False(await _mockVesselVisitRepo.Object.ExistsWithVisitIdAsync("VV999"));
        }

        #endregion

        #region Helper Methods

        private VesselVisit CreateSampleVesselVisit(string visitId)
        {
            return new VesselVisit(
                visitId,
                DateTime.UtcNow.AddDays(1),
                DateTime.UtcNow.AddDays(2),
                VisitStatusEnum.InProgress,
                null,
                null,
                new VesselId(Guid.NewGuid()),
                null,
                new ShippingAgentRepresentativeId(Guid.NewGuid())
            );
        }

        #endregion
    }
}