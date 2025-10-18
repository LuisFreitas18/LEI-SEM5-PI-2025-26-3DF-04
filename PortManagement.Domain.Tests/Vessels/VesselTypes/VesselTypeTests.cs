using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Shared;

namespace PortManagement.Tests.Domain.Vessels.VesselTypes
{
    public class VesselTypeTests
    {
        private readonly OperationalConstraints _validConstraints;
        private readonly string _validName = "Container Ship";
        private readonly string _validDescription = "Large container vessel";
        private readonly double _validCapacity = 20000.0;

        public VesselTypeTests()
        {
            _validConstraints = new OperationalConstraints(24, 22, 10);
        }

        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidParameters_ShouldCreateVesselType()
        {
            // Act
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Assert
            Assert.NotNull(vesselType);
            Assert.NotNull(vesselType.Id);
            Assert.Equal(_validName, vesselType.VesselTypeName);
            Assert.Equal(_validDescription, vesselType.VesselTypeDescription);
            Assert.Equal(_validCapacity, vesselType.VesselCapacityTEU);
            Assert.Equal(_validConstraints, vesselType.OperationalConstraints);
            Assert.NotNull(vesselType.Vessels);
            Assert.Empty(vesselType.Vessels);
            Assert.NotNull(vesselType.Docks);
            Assert.Empty(vesselType.Docks);
        }

        [Fact]
        public void Constructor_WithEmptyName_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new VesselType("", _validDescription, _validCapacity, _validConstraints));
            
            Assert.Equal("Vessel type name is required", exception.Message);
        }

        [Fact]
        public void Constructor_WithNullName_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new VesselType(null, _validDescription, _validCapacity, _validConstraints));
            
            Assert.Equal("Vessel type name is required", exception.Message);
        }

        [Fact]
        public void Constructor_WithWhitespaceName_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new VesselType("   ", _validDescription, _validCapacity, _validConstraints));
            
            Assert.Equal("Vessel type name is required", exception.Message);
        }

        [Fact]
        public void Constructor_WithZeroCapacity_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new VesselType(_validName, _validDescription, 0, _validConstraints));
            
            Assert.Equal("Vessel capacity in TEU must be greater than zero", exception.Message);
        }

        [Fact]
        public void Constructor_WithNegativeCapacity_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new VesselType(_validName, _validDescription, -1000, _validConstraints));
            
            Assert.Equal("Vessel capacity in TEU must be greater than zero", exception.Message);
        }

        [Fact]
        public void Constructor_WithNullConstraints_ShouldThrowArgumentException()
        {
            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                new VesselType(_validName, _validDescription, _validCapacity, null));
            
            Assert.Equal("Operational constraints are required", exception.Message);
        }

        #endregion

        #region ChangeVesselTypeName Tests

        [Fact]
        public void ChangeVesselTypeName_WithValidName_ShouldUpdateName()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var newName = "Bulk Carrier";

            // Act
            vesselType.ChangeVesselTypeName(newName);

            // Assert
            Assert.Equal(newName, vesselType.VesselTypeName);
        }

        [Fact]
        public void ChangeVesselTypeName_WithEmptyName_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.ChangeVesselTypeName(""));
            
            Assert.Equal("VesselTypeName is required and cannot be empty.", exception.Message);
        }

        [Fact]
        public void ChangeVesselTypeName_WithNullName_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.ChangeVesselTypeName(null));
            
            Assert.Equal("VesselTypeName is required and cannot be empty.", exception.Message);
        }

        #endregion

        #region ChangeVesselTypeDescription Tests

        [Fact]
        public void ChangeVesselTypeDescription_WithValidDescription_ShouldUpdateDescription()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var newDescription = "Updated description";

            // Act
            vesselType.ChangeVesselTypeDescription(newDescription);

            // Assert
            Assert.Equal(newDescription, vesselType.VesselTypeDescription);
        }

        [Fact]
        public void ChangeVesselTypeDescription_WithNull_ShouldUpdateDescription()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act
            vesselType.ChangeVesselTypeDescription(null);

            // Assert
            Assert.Null(vesselType.VesselTypeDescription);
        }

        #endregion

        #region ChangeVesselCapacityTEU Tests

        [Fact]
        public void ChangeVesselCapacityTEU_WithValidCapacity_ShouldUpdateCapacity()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var newCapacity = 15000.0;

            // Act
            vesselType.ChangeVesselCapacityTEU(newCapacity);

            // Assert
            Assert.Equal(newCapacity, vesselType.VesselCapacityTEU);
        }

        [Fact]
        public void ChangeVesselCapacityTEU_WithZeroCapacity_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.ChangeVesselCapacityTEU(0));
            
            Assert.Equal("VesselCapacityTEU must be greater than zero.", exception.Message);
        }

        [Fact]
        public void ChangeVesselCapacityTEU_WithNegativeCapacity_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.ChangeVesselCapacityTEU(-1000));
            
            Assert.Equal("VesselCapacityTEU must be greater than zero.", exception.Message);
        }

        #endregion

        #region ChangeOperationalConstraints Tests

        [Fact]
        public void ChangeOperationalConstraints_WithValidConstraints_ShouldUpdateConstraints()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var newConstraints = new OperationalConstraints(20, 18, 8);

            // Act
            vesselType.ChangeOperationalConstraints(newConstraints);

            // Assert
            Assert.Equal(newConstraints, vesselType.OperationalConstraints);
        }

        [Fact]
        public void ChangeOperationalConstraints_WithNull_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.ChangeOperationalConstraints(null));
            
            Assert.Equal("OperationalConstraints is required.", exception.Message);
        }

        #endregion

        #region Vessel Management Tests

        [Fact]
        public void AddVessel_WithValidVessel_ShouldAddToList()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var vessel = CreateTestVessel();

            // Act
            vesselType.AddVessel(vessel);

            // Assert
            Assert.Single(vesselType.Vessels);
            Assert.Contains(vessel, vesselType.Vessels);
        }

        [Fact]
        public void AddVessel_WithNullVessel_ShouldThrowArgumentException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                vesselType.AddVessel(null));
            
            Assert.Equal("Vessel cannot be null", exception.Message);
        }

        [Fact]
        public void AddVessel_WithDuplicateVessel_ShouldThrowArgumentException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var vessel = CreateTestVessel();
            vesselType.AddVessel(vessel);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                vesselType.AddVessel(vessel));
            
            Assert.Equal("Vessel with the same ID already exists in this VesselType", exception.Message);
        }

        [Fact]
        public void RemoveVessel_WithExistingVessel_ShouldRemoveFromList()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var vessel = CreateTestVessel();
            vesselType.AddVessel(vessel);

            // Act
            vesselType.RemoveVessel(vessel);

            // Assert
            Assert.Empty(vesselType.Vessels);
            Assert.DoesNotContain(vessel, vesselType.Vessels);
        }

        [Fact]
        public void RemoveVessel_WithNullVessel_ShouldThrowArgumentException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                vesselType.RemoveVessel(null));
            
            Assert.Equal("Vessel cannot be null", exception.Message);
        }

        [Fact]
        public void RemoveVessel_WithNonExistingVessel_ShouldThrowArgumentException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var vessel = CreateTestVessel();

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() =>
                vesselType.RemoveVessel(vessel));
            
            Assert.Equal("Vessel with the specified ID does not exist in this VesselType", exception.Message);
        }

        [Fact]
        public void ChangeVessels_WithValidList_ShouldUpdateList()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);
            var vessels = new List<Vessel> { CreateTestVessel(), CreateTestVessel() };

            // Act
            vesselType.ChangeVessels(vessels);

            // Assert
            Assert.Equal(vessels, vesselType.Vessels);
            Assert.Equal(2, vesselType.Vessels.Count);
        }

        [Fact]
        public void ChangeVessels_WithNull_ShouldThrowBusinessRuleValidationException()
        {
            // Arrange
            var vesselType = new VesselType(_validName, _validDescription, _validCapacity, _validConstraints);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() =>
                vesselType.ChangeVessels(null));
            
            Assert.Equal("Vessels list cannot be null.", exception.Message);
        }

        #endregion

        #region Helper Methods

        private Vessel CreateTestVessel()
        {
            var captain = new VesselPersonnel("Captain Test", "Master");
            var crew = new List<VesselPersonnel>
            {
                new VesselPersonnel("Officer Test", "Chief Officer")
            };
            
            return new Vessel(
                "Test Vessel",
                "1234567",
                "Test Owner",
                captain,
                crew,
                null,
                new VesselTypeId(Guid.NewGuid())
            );
        }

        #endregion
    }
}