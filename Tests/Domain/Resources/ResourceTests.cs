using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Domain.Tests.Resources
{
    public class ResourceTests
    {
        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidTruckParameters_ShouldCreateResource()
        {
            // Arrange & Act
            var resource = CreateValidTruck();

            // Assert
            Assert.NotNull(resource);
            Assert.Equal("TRK001", resource.Code);
            Assert.Equal(ResourceStatus.Active, resource.Status);
            Assert.Empty(resource.AssignedDocks);
            Assert.Empty(resource.RequiredQualifications);
        }

        [Fact]
        public void Constructor_WithValidYardCraneParameters_ShouldCreateResource()
        {
            // Arrange & Act
            var resource = CreateValidYardCrane();

            // Assert
            Assert.NotNull(resource);
            Assert.Equal(ResourceStatus.Active, resource.Status);
            Assert.True(resource.Type.IsMovable);
        }

        [Fact]
        public void Constructor_WithValidSTSCraneParameters_ShouldCreateResource()
        {
            // Arrange
            var code = "STS001";
            var description = new ResourceDescription("Ship-to-Shore Crane");
            var type = new ResourceType(StaticResourceType.STS_Crane);
            var capacity = new ResourceCapacity(craneContainersPerHour: 30);
            var setupTime = new SetupTime(0);

            // Act
            var resource = new Resource(code, description, type, capacity, setupTime);

            // Assert
            Assert.NotNull(resource);
            Assert.False(resource.Type.IsMovable);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void Constructor_WithNullOrEmptyCode_ShouldThrowException(string code)
        {
            // Arrange
            var description = new ResourceDescription("Test Resource");
            var type = new ResourceType(MovableResourceType.Truck);
            var capacity = new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60);
            var setupTime = new SetupTime(100);

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => new Resource(code, description, type, capacity, setupTime));
        }

        [Fact]
        public void Constructor_WithCodeExceeding20Characters_ShouldThrowException()
        {
            // Arrange
            var longCode = "VERYLONGRESOURCECODE123456";
            var description = new ResourceDescription("Test Resource");
            var type = new ResourceType(MovableResourceType.Truck);
            var capacity = new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60);
            var setupTime = new SetupTime(100);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                new Resource(longCode, description, type, capacity, setupTime));
            Assert.Contains("20 characters", exception.Message);
        }

        [Theory]
        [InlineData("trk001", "TRK001")]
        [InlineData("TrK001", "TRK001")]
        public void Constructor_ShouldNormalizeCode(string input, string expected)
        {
            // Arrange
            var description = new ResourceDescription("Test Resource");
            var type = new ResourceType(MovableResourceType.Truck);
            var capacity = new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60);
            var setupTime = new SetupTime(100);

            // Act
            var resource = new Resource(input, description, type, capacity, setupTime);

            // Assert
            Assert.Equal(expected, resource.Code);
        }

        #endregion

        #region Status Management Tests

        [Fact]
        public void Activate_WhenInactive_ShouldChangeStatusToActive()
        {
            // Arrange
            var resource = CreateValidTruck();
            resource.Deactivate();

            // Act
            resource.Activate();

            // Assert
            Assert.Equal(ResourceStatus.Active, resource.Status);
        }

        [Fact]
        public void Activate_WhenAlreadyActive_ShouldThrowException()
        {
            // Arrange
            var resource = CreateValidTruck();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => resource.Activate());
            Assert.Contains("already active", exception.Message.ToLower());
        }

        [Fact]
        public void Deactivate_WhenActive_ShouldChangeStatusToInactive()
        {
            // Arrange
            var resource = CreateValidTruck();

            // Act
            resource.Deactivate();

            // Assert
            Assert.Equal(ResourceStatus.Inactive, resource.Status);
        }

        [Fact]
        public void Deactivate_WhenAlreadyInactive_ShouldThrowException()
        {
            // Arrange
            var resource = CreateValidTruck();
            resource.Deactivate();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => resource.Deactivate());
            Assert.Contains("already inactive", exception.Message.ToLower());
        }

        [Fact]
        public void SetMaintenance_ShouldChangeStatusToMaintenance()
        {
            // Arrange
            var resource = CreateValidTruck();

            // Act
            resource.SetMaintenance();

            // Assert
            Assert.Equal(ResourceStatus.Maintenance, resource.Status);
        }

        [Fact]
        public void Activate_AfterMaintenance_ShouldChangeStatusToActive()
        {
            // Arrange
            var resource = CreateValidTruck();
            resource.SetMaintenance();

            // Act
            resource.Activate();

            // Assert
            Assert.Equal(ResourceStatus.Active, resource.Status);
        }

        #endregion

        #region Dock Assignment Tests

        [Fact]
        public void AssignToDock_WithValidDock_ShouldAddDockToList()
        {
            // Arrange
            var resource = CreateValidTruck();
            var dock = CreateValidDock("DOCK1");

            // Act
            resource.AssignToDock(dock);

            // Assert
            Assert.Single(resource.AssignedDocks);
            Assert.Contains(dock, resource.AssignedDocks);
        }

        [Fact]
        public void AssignToDock_WithMultipleDocks_ShouldAddAllDocks()
        {
            // Arrange
            var resource = CreateValidTruck();
            var dock1 = CreateValidDock("DOCK1");
            var dock2 = CreateValidDock("DOCK2");
            var dock3 = CreateValidDock("DOCK3");

            // Act
            resource.AssignToDock(dock1);
            resource.AssignToDock(dock2);
            resource.AssignToDock(dock3);

            // Assert
            Assert.Equal(3, resource.AssignedDocks.Count);
        }

        [Fact]
        public void AssignToDock_WithDuplicateDock_ShouldThrowException()
        {
            // Arrange
            var resource = CreateValidTruck();
            var dock = CreateValidDock("DOCK1");
            resource.AssignToDock(dock);

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => resource.AssignToDock(dock));
        }

        [Fact]
        public void UnassignFromDock_WithAssignedDock_ShouldRemoveDock()
        {
            // Arrange
            var resource = CreateValidTruck();
            var dock = CreateValidDock("DOCK1");
            resource.AssignToDock(dock);

            // Act
            resource.UnassignFromDock(dock);

            // Assert
            Assert.Empty(resource.AssignedDocks);
        }

        [Fact]
        public void UnassignFromAllDocks_ShouldRemoveAllDocks()
        {
            // Arrange
            var resource = CreateValidTruck();
            var dock1 = CreateValidDock("DOCK1");
            var dock2 = CreateValidDock("DOCK2");
            resource.AssignToDock(dock1);
            resource.AssignToDock(dock2);

            // Act
            resource.UnassignFromAllDocks();

            // Assert
            Assert.Empty(resource.AssignedDocks);
        }

        #endregion

        #region Qualification Management Tests

        [Fact]
        public void AddQualificationRequirement_WithValidQualification_ShouldAddToList()
        {
            // Arrange
            var resource = CreateValidTruck();
            var qualificationCode = new QualificationCode("CERT001");

            // Act
            resource.AddQualificationRequirement(qualificationCode);

            // Assert
            Assert.Single(resource.RequiredQualifications);
            Assert.Contains(qualificationCode, resource.RequiredQualifications);
        }

        [Fact]
        public void AddQualificationRequirement_WithMultipleQualifications_ShouldAddAll()
        {
            // Arrange
            var resource = CreateValidTruck();
            var qual1 = new QualificationCode("CERT001");
            var qual2 = new QualificationCode("CERT002");

            // Act
            resource.AddQualificationRequirement(qual1);
            resource.AddQualificationRequirement(qual2);

            // Assert
            Assert.Equal(2, resource.RequiredQualifications.Count);
        }

        [Fact]
        public void AddQualificationRequirement_WithDuplicateQualification_ShouldThrowException()
        {
            // Arrange
            var resource = CreateValidTruck();
            var qualificationCode = new QualificationCode("CERT001");
            resource.AddQualificationRequirement(qualificationCode);

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => resource.AddQualificationRequirement(qualificationCode));
        }

        [Fact]
        public void RemoveQualificationRequirement_WithExistingQualification_ShouldRemove()
        {
            // Arrange
            var resource = CreateValidTruck();
            var qualificationCode = new QualificationCode("CERT001");
            resource.AddQualificationRequirement(qualificationCode);

            // Act
            resource.RemoveQualificationRequirement(qualificationCode);

            // Assert
            Assert.Empty(resource.RequiredQualifications);
        }

        #endregion

        #region Update Tests

        [Fact]
        public void UpdateDescription_WithValidDescription_ShouldUpdateSuccessfully()
        {
            // Arrange
            var resource = CreateValidTruck();
            var newDescription = new ResourceDescription("Updated Heavy Duty Truck");

            // Act
            resource.UpdateDescription(newDescription);

            // Assert
            Assert.Equal(newDescription, resource.Description);
        }

        [Fact]
        public void UpdateCapacity_WithValidCapacity_ShouldUpdateSuccessfully()
        {
            // Arrange
            var resource = CreateValidTruck();
            var newCapacity = new ResourceCapacity(truckContainersPerTrip: 3, truckAverageSpeedPerHour: 70);

            // Act
            resource.UpdateCapacity(newCapacity);

            // Assert
            Assert.Equal(newCapacity, resource.Capacity);
        }

        [Fact]
        public void UpdateSetupTime_WithValidSetupTime_ShouldUpdateSuccessfully()
        {
            // Arrange
            var resource = CreateValidTruck();
            var newSetupTime = new SetupTime(500);

            // Act
            resource.UpdateSetupTime(newSetupTime);

            // Assert
            Assert.Equal(newSetupTime, resource.SetupTime);
        }

        #endregion

        #region Helper Methods

        private Resource CreateValidTruck()
        {
            return new Resource(
                "TRK001",
                new ResourceDescription("Heavy Duty Truck"),
                new ResourceType(MovableResourceType.Truck),
                new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60),
                new SetupTime(300)
            );
        }

        private Resource CreateValidYardCrane()
        {
            return new Resource(
                "YCRANE001",
                new ResourceDescription("Yard Crane"),
                new ResourceType(MovableResourceType.YardCrane),
                new ResourceCapacity(craneContainersPerHour: 20),
                new SetupTime(600)
            );
        }

        private Dock CreateValidDock(string name)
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
