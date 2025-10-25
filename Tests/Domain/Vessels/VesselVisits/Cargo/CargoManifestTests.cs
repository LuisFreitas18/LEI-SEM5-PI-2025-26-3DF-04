using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;
using PortManagement.Domain.Shared;

namespace Tests.Domain.Vessels.VesselVisits.Cargo
{
    public class CargoManifestTests
    {
        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidData_ShouldCreateCargoManifest()
        {
            // Arrange - Basic constructor test without validation
            var containerISOs = new List<string> { "ABCD1234567" };
            
            // Act
            var manifest = new CargoManifest(containerISOs, 1, false, CargoTypeEnum.General);

            // Assert
            Assert.Equal(containerISOs, manifest.ContainerISO);
            Assert.Equal(1, manifest.NumberOfContainers);
            Assert.False(manifest.IsDangerousCargo);
            Assert.Equal(CargoTypeEnum.General, manifest.CargoType);
        }

        [Fact]
        public void Validate_WithZeroContainers_ShouldThrowException()
        {
            // Arrange
            var manifest = new CargoManifest(new List<string>(), 0, false, CargoTypeEnum.General);

            // Act & Assert
            Assert.Throws<ArgumentException>(() => manifest.Validate());
        }

        [Fact]
        public void Validate_WithMismatchedContainerCount_ShouldThrowException()
        {
            // Arrange - Test mismatched count without validating individual containers
            var manifest = new CargoManifest(
                new List<string> { "ABCD1234567" },
                2, 
                false, 
                CargoTypeEnum.General
            );

            // Act & Assert
            Assert.Throws<ArgumentException>(() => manifest.Validate());
        }

        #endregion

        #region Container ISO Validation Tests

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        [InlineData("ABC123456")] // Too short
        [InlineData("ABCD12345678")] // Too long
        [InlineData("1234567890A")] // Wrong format
        public void AddContainer_WithInvalidISO_ShouldThrowException(string containerISO)
        {
            // Arrange
            var manifest = new CargoManifest(new List<string>(), 0, false, CargoTypeEnum.General);

            // Act & Assert
            Assert.ThrowsAny<Exception>(() => manifest.AddContainer(containerISO));
        }

        [Fact]
        public void RemoveContainer_WithExistingContainer_ShouldRemoveContainer()
        {
            // Arrange - Basic remove test without validation
            var containerISO = "ABCD1234567";
            var manifest = new CargoManifest(new List<string> { containerISO }, 1, false, CargoTypeEnum.General);

            // Act
            manifest.RemoveContainer(containerISO);

            // Assert
            Assert.DoesNotContain(containerISO, manifest.ContainerISO);
            Assert.Equal(0, manifest.NumberOfContainers);
        }

        [Fact]
        public void RemoveContainer_WithNonExistingContainer_ShouldThrowException()
        {
            // Arrange
            var manifest = new CargoManifest(new List<string> { "ABCD1234567" }, 1, false, CargoTypeEnum.General);

            // Act & Assert
            Assert.Throws<ArgumentException>(() => manifest.RemoveContainer("EFGH1234567"));
        }

        #endregion

        #region Change Methods Tests

        [Fact]
        public void ChangeNumberOfContainers_WithValidNumber_ShouldUpdateCount()
        {
            // Arrange
            var containers = new List<string> { "ABCD1234567", "EFGH1234567" };
            var manifest = new CargoManifest(containers, 2, false, CargoTypeEnum.General);

            // Act
            manifest.ChangeNumberOfContainers(2);

            // Assert
            Assert.Equal(2, manifest.NumberOfContainers);
        }

        [Fact]
        public void ChangeNumberOfContainers_WithZero_ShouldThrowException()
        {
            // Arrange
            var manifest = new CargoManifest(new List<string> { "ABCD1234567" }, 1, false, CargoTypeEnum.General);

            // Act & Assert
            Assert.Throws<ArgumentException>(() => manifest.ChangeNumberOfContainers(0));
        }

        [Fact]
        public void ChangeIsDangerousCargo_ShouldUpdateValue()
        {
            // Arrange
            var manifest = new CargoManifest(new List<string> { "ABCD1234567" }, 1, false, CargoTypeEnum.General);

            // Act
            manifest.ChangeIsDangerousCargo(true);

            // Assert
            Assert.True(manifest.IsDangerousCargo);
        }

        #endregion

        #region Duplicate Container Tests

        [Fact]
        public void Constructor_WithDuplicateContainers_ShouldThrowException()
        {
            // Arrange
            var duplicateContainers = new List<string> { "ABCD1234567", "ABCD1234567" };

            // Act
            var manifest = new CargoManifest(duplicateContainers, 2, false, CargoTypeEnum.General);

            // Assert - Exception should be thrown when Validate() is called
            Assert.Throws<ArgumentException>(() => manifest.Validate());
        }

        #endregion
    }
}