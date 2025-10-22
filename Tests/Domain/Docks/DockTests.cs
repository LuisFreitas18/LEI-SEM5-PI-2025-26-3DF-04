using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;
using PortManagement.Domain.Shared;
using System.Linq;

namespace PortManagement.Domain.Tests.Docks
{
    public class DockTests
    {
        private readonly string _validDockName = "Dock A";
        private readonly string _validDockLocation = "North Terminal";
        private readonly double _validLength = 300.0;
        private readonly double _validDepth = 50.0;
        private readonly double _validMaxDraft = 15.0;
        private readonly List<StorageArea> _validStorageAreas;
        private readonly List<VesselType> _validVesselTypes;
        private readonly List<Resource> _validResources;

        public DockTests()
        {
            _validStorageAreas = new List<StorageArea>
            {
                CreateTestStorageArea("YARD-A-001"),
                CreateTestStorageArea("YARD-A-002")
            };

            _validVesselTypes = new List<VesselType>
            {
                CreateTestVesselType("Container Ship"),
                CreateTestVesselType("Bulk Carrier")
            };

            _validResources = new List<Resource>
            {
                CreateTestResource("R001"),
                CreateTestResource("R002")

            };

        }

        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidParameters_ShouldCreateDock()
        {
            // Act
            var dock = new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources);

            // Assert
            Assert.NotNull(dock);
            Assert.NotNull(dock.Id);
            Assert.Equal(_validDockName, dock.DockName);
            Assert.Equal(_validDockLocation, dock.DockLocation);
            Assert.Equal(_validLength, dock.Length);
            Assert.Equal(_validDepth, dock.Depth);
            Assert.Equal(_validMaxDraft, dock.MaxDraft);
            Assert.Equal(2, dock.StorageAreas.Count);
            Assert.Equal(2, dock.VesselTypes.Count);
            Assert.Equal(2, dock.AssignedResources.Count);
        }

        [Fact]
        public void Constructor_WithNullStorageAreas_ShouldCreateDockWithEmptyStorageAreas()
        {
            // Act
            var dock = new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, _validMaxDraft, null, _validVesselTypes, _validResources);

            // Assert
            Assert.NotNull(dock.StorageAreas);
            Assert.Empty(dock.StorageAreas);
        }

        [Fact]
        public void Constructor_WithNullVesselTypes_ShouldCreateDockWithEmptyVesselTypes()
        {
            // Act
            var dock = new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, null, _validResources);

            // Assert
            Assert.NotNull(dock.VesselTypes);
            Assert.Empty(dock.VesselTypes);
        }

        [Fact]
        public void Constructor_WithNullResources_ShouldCreateDockWithEmptyResources()
        {
            // Act
            var dock = new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, null);

            // Assert
            Assert.NotNull(dock.AssignedResources);
            Assert.Empty(dock.AssignedResources);
        }

        [Fact]
        public void Constructor_WithEmptyDockName_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock("", _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("DockName cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNullDockName_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(null, _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("DockName cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithWhitespaceDockName_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock("   ", _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("DockName cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithZeroLength_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(_validDockName, _validDockLocation, 0, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("Length must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNegativeLength_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(_validDockName, _validDockLocation, -100, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("Length must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithZeroDepth_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(_validDockName, _validDockLocation, _validLength, 0, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("Depth must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNegativeDepth_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(_validDockName, _validDockLocation, _validLength, -50, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("Depth must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithZeroMaxDraft_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, 0, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("MaxDraft must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNegativeMaxDraft_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, -10, _validStorageAreas, _validVesselTypes, _validResources));
            Assert.Equal("MaxDraft must be greater than zero.", exception.Message);
        }

        [Fact]
        public void AddStorageArea_WithNullStorageArea_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.AddStorageArea(null));
            Assert.Equal("StorageArea cannot be null.", exception.Message);
        }


        [Fact]
        public void RemoveStorageArea_WithNullStorageArea_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.RemoveStorageArea(null));
            Assert.Equal("StorageArea cannot be null.", exception.Message);
        }

        [Fact]
        public void AddStorageArea_WithDuplicateStorageArea_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var dock = CreateValidDock();
            var storageArea = dock.StorageAreas.First();  

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => dock.AddStorageArea(storageArea));
            Assert.Equal("Storage area is already associated with this Dock.", exception.Message);  
        }



        [Fact]
        public void ChangeVesselTypes_WithNullVesselTypes_ShouldThrowArgumentNullException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentNullException>(() => dock.ChangeVesselTypes(null));
            Assert.Equal("Value cannot be null. (Parameter 'vesselTypes')", exception.Message);
        }

        [Fact]
        public void AddStorageArea_ShouldAddNewStorageArea()
        {
            // Arrange
            var dock = CreateValidDock();
            var newStorageArea = CreateTestStorageArea("YARD-A-003");

            // Act
            dock.AddStorageArea(newStorageArea);

            // Assert
            Assert.Contains(newStorageArea, dock.StorageAreas);
        }

        [Fact]
        public void RemoveStorageArea_ShouldRemoveExistingStorageArea()
        {
            // Arrange
            var dock = CreateValidDock();
            var storageAreaToRemove = dock.StorageAreas.First(); 

            // Act
            dock.RemoveStorageArea(storageAreaToRemove);

            // Assert
            Assert.DoesNotContain(storageAreaToRemove, dock.StorageAreas);
        }

        [Fact]
        public void AddStorageArea_ShouldThrowBusinessRuleValidationException_WhenStorageAreaIsAlreadyAdded()
        {
            // Arrange
            var dock = CreateValidDock();
            var existingStorageArea = dock.StorageAreas.First();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => dock.AddStorageArea(existingStorageArea));
            Assert.Equal("Storage area is already associated with this Dock.", exception.Message);
        }

        [Fact]
        public void RemoveStorageArea_ShouldThrowBusinessRuleValidationException_WhenStorageAreaIsNotAdded()
        {
            // Arrange
            var dock = CreateValidDock();
            var newStorageArea = CreateTestStorageArea("YARD-A-004"); 

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => dock.RemoveStorageArea(newStorageArea));
            Assert.Equal("StorageArea is not associated with this Dock.", exception.Message);
        }




        #endregion

        #region ChangeDockName Tests

        [Fact]
        public void ChangeDockName_WithValidName_ShouldUpdateDockName()
        {
            // Arrange
            var dock = CreateValidDock();
            var newName = "Dock B";

            // Act
            dock.ChangeDockName(newName);

            // Assert
            Assert.Equal(newName, dock.DockName);
        }

        [Fact]
        public void ChangeDockName_WithEmptyName_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.ChangeDockName(""));
            Assert.Equal("DockName cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void ChangeDockName_WithNullName_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.ChangeDockName(null));
            Assert.Equal("DockName cannot be null or empty.", exception.Message);
        }

        #endregion

        #region ChangeDockLocation Tests

        [Fact]
        public void ChangeDockLocation_WithValidLocation_ShouldUpdateDockLocation()
        {
            // Arrange
            var dock = CreateValidDock();
            var newLocation = "South Terminal";

            // Act
            dock.ChangeDockLocation(newLocation);

            // Assert
            Assert.Equal(newLocation, dock.DockLocation);
        }

        [Fact]
        public void ChangeDockLocation_WithEmptyLocation_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.ChangeDockLocation(""));
            Assert.Equal("DockLocation cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void ChangeDockLocation_WithNullLocation_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.ChangeDockLocation(null));
            Assert.Equal("DockLocation cannot be null or empty.", exception.Message);
        }

        #endregion

        #region ChangeLength Tests

        [Fact]
        public void ChangeLength_WithValidLength_ShouldUpdateLength()
        {
            // Arrange
            var dock = CreateValidDock();
            var newLength = 400.0;

            // Act
            dock.ChangeLength(newLength);

            // Assert
            Assert.Equal(newLength, dock.Length);
        }

        [Fact]
        public void ChangeLength_WithZeroLength_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.ChangeLength(0));
            Assert.Equal("Length must be greater than zero.", exception.Message);
        }

        [Fact]
        public void ChangeLength_WithNegativeLength_ShouldThrowArgumentException()
        {
            // Arrange
            var dock = CreateValidDock();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => dock.ChangeLength(-100));
            Assert.Equal("Length must be greater than zero.", exception.Message);
        }

        #endregion

        #region Helper Methods

        private Dock CreateValidDock()
        {
            return new Dock(_validDockName, _validDockLocation, _validLength, _validDepth, _validMaxDraft, _validStorageAreas, _validVesselTypes, _validResources);
        }

        private StorageArea CreateTestStorageArea(string areaId)
        {
            return new StorageArea(areaId, 5000, 2500, "North Terminal", StorageTypeEnum.Yard, new List<Dock>());
        }

        private VesselType CreateTestVesselType(string vesselTypeName)
        {
            var operationalConstraints = new OperationalConstraints(24, 22, 10);
            return new VesselType(vesselTypeName, "Description", 20000, operationalConstraints);
        }

        private Resource CreateTestResource(string resourceCode)
        {
            var description = new ResourceDescription("Test Resource");
            var type = new ResourceType(MovableResourceType.YardCrane);
            var capacity = new ResourceCapacity(10);
            var setupTime = new SetupTime(100);
            return new Resource(resourceCode, description, type, capacity, setupTime);
        }


        #endregion
    }
}
