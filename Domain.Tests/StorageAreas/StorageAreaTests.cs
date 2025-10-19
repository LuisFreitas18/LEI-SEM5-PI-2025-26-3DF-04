using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.StorageAreas;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Domain.Tests.StorageAreas
{
    public class StorageAreaTests
    {
        private readonly string _validAreaId = "YARD-A-001";
        private readonly double _validMaxCapacity = 5000.0;
        private readonly double _validCurrentOccupancy = 2500.0;
        private readonly string _validLocation = "North Terminal - Yard A";
        private readonly StorageTypeEnum _validStorageType = StorageTypeEnum.Yard;
        private readonly List<Dock> _validDocks;

        public StorageAreaTests()
        {
            _validDocks = new List<Dock>
            {
                CreateTestDock("Container Terminal 1"),
                CreateTestDock("Container Terminal 2")
            };
        }

        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidParameters_ShouldCreateStorageArea()
        {
            // Act
            var storageArea = new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy, 
                                            _validLocation, _validStorageType, _validDocks);

            // Assert
            Assert.NotNull(storageArea);
            Assert.NotNull(storageArea.Id);
            Assert.Equal(_validAreaId, storageArea.AreaId);
            Assert.Equal(_validMaxCapacity, storageArea.MaxCapacityTEU);
            Assert.Equal(_validCurrentOccupancy, storageArea.CurrentOccupancyTEU);
            Assert.Equal(_validLocation, storageArea.Location);
            Assert.Equal(_validStorageType, storageArea.StorageType);
            Assert.NotNull(storageArea.Docks);
            Assert.Equal(2, storageArea.Docks.Count);
        }

        [Fact]
        public void Constructor_WithNullDocks_ShouldCreateEmptyDocksList()
        {
            // Act
            var storageArea = new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy,
                                            _validLocation, _validStorageType, null);

            // Assert
            Assert.NotNull(storageArea.Docks);
            Assert.Empty(storageArea.Docks);
        }

        [Fact]
        public void Constructor_WithEmptyAreaId_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea("", _validMaxCapacity, _validCurrentOccupancy, 
                              _validLocation, _validStorageType, _validDocks));
            
            Assert.Equal("AreaId cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNullAreaId_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea(null, _validMaxCapacity, _validCurrentOccupancy,
                              _validLocation, _validStorageType, _validDocks));
            
            Assert.Equal("AreaId cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithWhitespaceAreaId_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea("   ", _validMaxCapacity, _validCurrentOccupancy,
                              _validLocation, _validStorageType, _validDocks));
            
            Assert.Equal("AreaId cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithZeroMaxCapacity_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea(_validAreaId, 0, _validCurrentOccupancy,
                              _validLocation, _validStorageType, _validDocks));
            
            Assert.Equal("MaxCapacityTEU must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNegativeMaxCapacity_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea(_validAreaId, -1000, _validCurrentOccupancy,
                              _validLocation, _validStorageType, _validDocks));
            
            Assert.Equal("MaxCapacityTEU must be greater than zero.", exception.Message);
        }

        [Fact]
        public void Constructor_WithCurrentOccupancyGreaterThanMaxCapacity_ShouldThrowBusinessRuleValidationException()
        {
            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                new StorageArea(_validAreaId, 1000, 1500, // Current > Max
                              _validLocation, _validStorageType, _validDocks));
            
            Assert.Equal("CurrentOccupancyTEU cannot exceed MaxCapacityTEU.", exception.Message);
        }

        [Fact]
        public void Constructor_WithEmptyLocation_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy,
                              "", _validStorageType, _validDocks));
            
            Assert.Equal("Location cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithNullLocation_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy,
                              null, _validStorageType, _validDocks));
            
            Assert.Equal("Location cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void Constructor_WithInvalidStorageType_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy,
                              _validLocation, (StorageTypeEnum)999, _validDocks));
            
            Assert.Equal("Invalid StorageType.", exception.Message);
        }

        #endregion

        #region ChangeAreaId Tests

        [Fact]
        public void ChangeAreaId_WithValidAreaId_ShouldUpdateAreaId()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var newAreaId = "WAREHOUSE-B-002";

            // Act
            storageArea.ChangeAreaId(newAreaId);

            // Assert
            Assert.Equal(newAreaId, storageArea.AreaId);
        }

        [Fact]
        public void ChangeAreaId_WithEmptyAreaId_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.ChangeAreaId(""));
            
            Assert.Equal("AreaId cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void ChangeAreaId_WithNullAreaId_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.ChangeAreaId(null));
            
            Assert.Equal("AreaId cannot be null or empty.", exception.Message);
        }

        #endregion

        #region ChangeLocation Tests

        [Fact]
        public void ChangeLocation_WithValidLocation_ShouldUpdateLocation()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var newLocation = "South Terminal - Updated Location";

            // Act
            storageArea.ChangeLocation(newLocation);

            // Assert
            Assert.Equal(newLocation, storageArea.Location);
        }

        [Fact]
        public void ChangeLocation_WithEmptyLocation_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.ChangeLocation(""));
            
            Assert.Equal("Location cannot be null or empty.", exception.Message);
        }

        [Fact]
        public void ChangeLocation_WithNullLocation_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.ChangeLocation(null));
            
            Assert.Equal("Location cannot be null or empty.", exception.Message);
        }

        #endregion

        #region ChangeMaxCapacityTEU Tests

        [Fact]
        public void ChangeMaxCapacityTEU_WithValidCapacity_ShouldUpdateMaxCapacity()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var newMaxCapacity = 8000.0;

            // Act
            storageArea.ChangeMaxCapacityTEU(newMaxCapacity);

            // Assert
            Assert.Equal(newMaxCapacity, storageArea.MaxCapacityTEU);
        }

        [Fact]
        public void ChangeMaxCapacityTEU_WithCapacityLessThanCurrentOccupancy_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var storageArea = new StorageArea(_validAreaId, 5000, 3000, _validLocation, _validStorageType, null);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                storageArea.ChangeMaxCapacityTEU(2000)); // Less than current 3000
            
            Assert.Equal("CurrentOccupancyTEU cannot exceed MaxCapacityTEU.", exception.Message);
        }

        #endregion

        #region ChangeCurrentOccupancyTEU Tests

        [Fact]
        public void ChangeCurrentOccupancyTEU_WithValidOccupancy_ShouldUpdateCurrentOccupancy()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var newOccupancy = 3000.0;

            // Act
            storageArea.ChangeCurrentOccupancyTEU(newOccupancy);

            // Assert
            Assert.Equal(newOccupancy, storageArea.CurrentOccupancyTEU);
        }

        [Fact]
        public void ChangeCurrentOccupancyTEU_WithNegativeOccupancy_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                storageArea.ChangeCurrentOccupancyTEU(-500));
            
            Assert.Equal("CurrentOccupancyTEU must be between 0 and MaxCapacityTEU.", exception.Message);
        }

        [Fact]
        public void ChangeCurrentOccupancyTEU_WithOccupancyGreaterThanMaxCapacity_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea(); // Max: 5000

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                storageArea.ChangeCurrentOccupancyTEU(6000)); // Greater than 5000
            
            Assert.Equal("CurrentOccupancyTEU must be between 0 and MaxCapacityTEU.", exception.Message);
        }

        [Fact]
        public void ChangeCurrentOccupancyTEU_WithZeroOccupancy_ShouldUpdateToZero()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act
            storageArea.ChangeCurrentOccupancyTEU(0);

            // Assert
            Assert.Equal(0, storageArea.CurrentOccupancyTEU);
        }

        [Fact]
        public void ChangeCurrentOccupancyTEU_WithMaxCapacityValue_ShouldUpdateToMaxCapacity()
        {
            // Arrange
            var storageArea = CreateValidStorageArea(); // Max: 5000

            // Act
            storageArea.ChangeCurrentOccupancyTEU(5000);

            // Assert
            Assert.Equal(5000, storageArea.CurrentOccupancyTEU);
        }

        #endregion

        #region ChangeStorageType Tests

        [Fact]
        public void ChangeStorageType_WithValidStorageType_ShouldUpdateStorageType()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var newStorageType = StorageTypeEnum.Warehouse;

            // Act
            storageArea.ChangeStorageType(newStorageType);

            // Assert
            Assert.Equal(newStorageType, storageArea.StorageType);
        }

        [Fact]
        public void ChangeStorageType_WithInvalidStorageType_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.ChangeStorageType((StorageTypeEnum)999));
            
            Assert.Equal("Invalid StorageType.", exception.Message);
        }

        #endregion

        #region ChangeDocks Tests

        [Fact]
        public void ChangeDocks_WithValidDocksList_ShouldUpdateDocks()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var newDocks = new List<Dock> { CreateTestDock("New Dock 1") };

            // Act
            storageArea.ChangeDocks(newDocks);

            // Assert
            Assert.Equal(newDocks, storageArea.Docks);
            Assert.Single(storageArea.Docks);
        }

        [Fact]
        public void ChangeDocks_WithEmptyList_ShouldUpdateToEmptyList()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var emptyDocks = new List<Dock>();

            // Act
            storageArea.ChangeDocks(emptyDocks);

            // Assert
            Assert.Equal(emptyDocks, storageArea.Docks);
            Assert.Empty(storageArea.Docks);
        }

        [Fact]
        public void ChangeDocks_WithNullDocksList_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.ChangeDocks(null));
            
            Assert.Equal("Docks list cannot be null.", exception.Message);
        }

        #endregion

        #region AssignDock Tests

        [Fact]
        public void AssignDock_WithValidDock_ShouldAddDockToList()
        {
            // Arrange
            var storageArea = new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy,
                                            _validLocation, _validStorageType, new List<Dock>());
            var dock = CreateTestDock("New Dock");

            // Act
            storageArea.AssignDock(dock);

            // Assert
            Assert.Single(storageArea.Docks);
            Assert.Contains(dock, storageArea.Docks);
        }

        [Fact]
        public void AssignDock_WithNullDock_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.AssignDock(null));
            
            Assert.Equal("Dock cannot be null.", exception.Message);
        }

        [Fact]
        public void AssignDock_WithAlreadyAssignedDock_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var existingDock = storageArea.Docks[0]; // Get first dock from valid storage area

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                storageArea.AssignDock(existingDock));
            
            Assert.Equal("Dock is already assigned to this StorageArea.", exception.Message);
        }

        #endregion

        #region RemoveDock Tests

        [Fact]
        public void RemoveDock_WithAssignedDock_ShouldRemoveDockFromList()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var dockToRemove = storageArea.Docks[0];
            var originalCount = storageArea.Docks.Count;

            // Act
            storageArea.RemoveDock(dockToRemove);

            // Assert
            Assert.Equal(originalCount - 1, storageArea.Docks.Count);
            Assert.DoesNotContain(dockToRemove, storageArea.Docks);
        }

        [Fact]
        public void RemoveDock_WithNullDock_ShouldThrowArgumentException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                storageArea.RemoveDock(null));
            
            Assert.Equal("Dock cannot be null.", exception.Message);
        }

        [Fact]
        public void RemoveDock_WithNotAssignedDock_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var storageArea = CreateValidStorageArea();
            var unassignedDock = CreateTestDock("Unassigned Dock");

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                storageArea.RemoveDock(unassignedDock));
            
            Assert.Equal("Dock is not assigned to this StorageArea.", exception.Message);
        }

        #endregion

        #region Helper Methods

        private StorageArea CreateValidStorageArea()
        {
            return new StorageArea(_validAreaId, _validMaxCapacity, _validCurrentOccupancy,
                                 _validLocation, _validStorageType, _validDocks);
        }

        private Dock CreateTestDock(string dockName)
        {
            return new Dock(
                dockName,
                "Test Location",
                250.0,  // length
                12.0,   // depth
                10.0,   // maxDraft
                new List<StorageArea>(),
                new List<VesselType>()
            );
        }

        #endregion
    }
}