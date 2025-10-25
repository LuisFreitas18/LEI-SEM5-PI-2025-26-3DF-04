using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;
using PortManagement.Domain.Resources;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;

namespace Tests.Domain.Vessels.VesselVisits
{
    public class VesselVisitTests
    {
        private readonly VesselId _validVesselId = new VesselId(Guid.NewGuid());
        private readonly DockId _validDockId = new DockId(Guid.NewGuid());
        private readonly ShippingAgentRepresentativeId _validShippingAgentId = new ShippingAgentRepresentativeId(Guid.NewGuid());
        private readonly DateTime _validETA = DateTime.UtcNow.AddDays(1);
        private readonly DateTime _validETD = DateTime.UtcNow.AddDays(2);

        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidData_ShouldCreateVesselVisit()
        {
            // Arrange & Act
            var vesselVisit = new VesselVisit(
                "VV001",
                _validETA,
                _validETD,
                VisitStatusEnum.InProgress,
                null,
                null,
                _validVesselId,
                null,
                _validShippingAgentId
            );

            // Assert
            Assert.Equal("VV001", vesselVisit.VisitId);
            Assert.Equal(_validETA, vesselVisit.ETA);
            Assert.Equal(_validETD, vesselVisit.ETD);
            Assert.Equal(VisitStatusEnum.InProgress, vesselVisit.VisitStatus);
            Assert.Equal(_validVesselId, vesselVisit.VesselId);
            Assert.Equal(_validShippingAgentId, vesselVisit.ShippingAgentRepresentativeId);
            Assert.Null(vesselVisit.DockId);
            Assert.Empty(vesselVisit.StaffMembers);
            Assert.Empty(vesselVisit.Resources);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void Constructor_WithInvalidVisitId_ShouldThrowException(string visitId)
        {
            // Act & Assert
            Assert.Throws<ArgumentException>(() => new VesselVisit(
                visitId, _validETA, _validETD, VisitStatusEnum.InProgress,
                null, null, _validVesselId, null, _validShippingAgentId
            ));
        }

        [Fact]
        public void Constructor_WithETAAfterETD_ShouldThrowException()
        {
            // Arrange
            var invalidETA = DateTime.UtcNow.AddDays(3);
            var invalidETD = DateTime.UtcNow.AddDays(2);

            // Act & Assert
            Assert.Throws<ArgumentException>(() => new VesselVisit(
                "VV001", invalidETA, invalidETD, VisitStatusEnum.InProgress,
                null, null, _validVesselId, null, _validShippingAgentId
            ));
        }

        [Fact]
        public void Constructor_WithApprovedStatusAndNoDock_ShouldThrowException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => new VesselVisit(
                "VV001", _validETA, _validETD, VisitStatusEnum.Approved,
                null, null, _validVesselId, null, _validShippingAgentId
            ));
        }

        [Fact]
        public void Constructor_WithRejectedStatusAndNoReason_ShouldThrowException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => new VesselVisit(
                "VV001", _validETA, _validETD, VisitStatusEnum.Rejected,
                null, null, _validVesselId, _validDockId, _validShippingAgentId
            ));
        }

        #endregion

        #region Change Methods Tests

        [Fact]
        public void ChangeETA_WithValidDate_ShouldUpdateETA()
        {
            // Arrange
            var vesselVisit = CreateValidVesselVisit();
            var newETA = DateTime.UtcNow.AddHours(12);

            // Act
            vesselVisit.ChangeETA(newETA);

            // Assert
            Assert.Equal(newETA, vesselVisit.ETA);
        }

        [Fact]
        public void ChangeETA_WithDateAfterETD_ShouldThrowException()
        {
            // Arrange
            var vesselVisit = CreateValidVesselVisit();
            var invalidETA = vesselVisit.ETD.AddHours(1);

            // Act & Assert
            Assert.Throws<ArgumentException>(() => vesselVisit.ChangeETA(invalidETA));
        }

        [Fact]
        public void ChangeVisitStatus_ToRejected_ShouldUpdateStatusAndReason()
        {
            // Arrange
            var vesselVisit = CreateValidVesselVisit();
            var rejectionReason = "Port congestion";

            // Act
            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Rejected, rejectionReason);

            // Assert
            Assert.Equal(VisitStatusEnum.Rejected, vesselVisit.VisitStatus);
            Assert.Equal(rejectionReason, vesselVisit.RejectionReason);
        }

        [Fact]
        public void ChangeVisitStatus_ToApproved_ShouldClearRejectionReason()
        {
            // Arrange
            var vesselVisit = CreateValidVesselVisit();
            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Rejected, "Test reason");

            // Act
            vesselVisit.ChangeVisitStatus(VisitStatusEnum.Approved, null);

            // Assert
            Assert.Equal(VisitStatusEnum.Approved, vesselVisit.VisitStatus);
            Assert.Null(vesselVisit.RejectionReason);
        }

        #endregion

        #region Staff and Resource Management Tests

        [Fact]
        public void AddStaffMember_WithValidStaffMember_ShouldAddToList()
        {
            // Arrange
            var vesselVisit = CreateValidVesselVisit();
            var staffMember = CreateMockStaffMember();

            // Act
            vesselVisit.AddStaffMember(staffMember);

            // Assert
            Assert.Contains(staffMember, vesselVisit.StaffMembers);
        }

        [Fact]
        public void AddResource_WithValidResource_ShouldAddToList()
        {
            // Arrange
            var vesselVisit = CreateValidVesselVisit();
            var resource = CreateMockResource();

            // Act
            vesselVisit.AddResource(resource);

            // Assert
            Assert.Contains(resource, vesselVisit.Resources);
        }

        #endregion

        #region Helper Methods

        private VesselVisit CreateValidVesselVisit()
        {
            return new VesselVisit(
                "VV001",
                _validETA,
                _validETD,
                VisitStatusEnum.InProgress,
                null,
                null,
                _validVesselId,
                null,
                _validShippingAgentId
            );
        }

        private StaffMember CreateMockStaffMember()
        {
            return new StaffMember(
                new StaffId(Guid.NewGuid()),
                new ShortName("Test Staff Member"),
                new StaffEmail("test@example.com"),
                new StaffPhone("921756243"),
                new OperationalWindow(DayOfWeek.Monday, DayOfWeek.Friday, TimeSpan.FromHours(9), TimeSpan.FromHours(17))
            );

        }

        private Resource CreateMockResource()
        {
            //double? craneContainersPerHour = null, double? truckContainersPerTrip = null, double? truckAverageSpeedPerHour = null
            ResourceCapacity resourceCapacity = new ResourceCapacity(
                100,
                10,
                80
            );

            ResourceType resourceType = new ResourceType(
                MovableResourceType.Truck
            );

            // string code, ResourceDescription description, ResourceType type, ResourceCapacity capacity, SetupTime setupTime
            return new Resource(
                "RES001",
                new ResourceDescription("Test Resource Description"),
                resourceType,
                resourceCapacity,
                new SetupTime(2)
            );
        }

        #endregion
    }
}