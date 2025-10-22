using System;
using Xunit;
using PortManagement.Domain.Vessels.VesselTypes;

namespace Tests.Domain.VesselTypes.ValueObjects
{
    public class OperationalConstraintsTests
    {
        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidValues_ShouldCreateInstance()
        {
            // Arrange
            int maxRows = 10;
            int maxBays = 15;
            int maxTiers = 8;

            // Act
            var constraints = new OperationalConstraints(maxRows, maxBays, maxTiers);

            // Assert
            Assert.Equal(maxRows, constraints.MaxRows);
            Assert.Equal(maxBays, constraints.MaxBays);
            Assert.Equal(maxTiers, constraints.MaxTiers);
        }

        [Theory]
        [InlineData(1, 1, 1)] // Minimum valid values
        [InlineData(50, 100, 20)] // Large valid values
        [InlineData(5, 10, 3)] // Typical values
        public void Constructor_WithValidValues_ShouldSetPropertiesCorrectly(int maxRows, int maxBays, int maxTiers)
        {
            // Act
            var constraints = new OperationalConstraints(maxRows, maxBays, maxTiers);

            // Assert
            Assert.Equal(maxRows, constraints.MaxRows);
            Assert.Equal(maxBays, constraints.MaxBays);
            Assert.Equal(maxTiers, constraints.MaxTiers);
        }

        [Fact]
        public void Constructor_WithZeroValues_ShouldAllowConstruction()
        {
            // Note: Constructor doesn't validate, only Validate() method does
            // Arrange & Act
            var constraints = new OperationalConstraints(0, 0, 0);

            // Assert
            Assert.Equal(0, constraints.MaxRows);
            Assert.Equal(0, constraints.MaxBays);
            Assert.Equal(0, constraints.MaxTiers);
        }

        [Fact]
        public void Constructor_WithNegativeValues_ShouldAllowConstruction()
        {
            // Note: Constructor doesn't validate, only Validate() method does
            // Arrange & Act
            var constraints = new OperationalConstraints(-1, -5, -10);

            // Assert
            Assert.Equal(-1, constraints.MaxRows);
            Assert.Equal(-5, constraints.MaxBays);
            Assert.Equal(-10, constraints.MaxTiers);
        }

        #endregion

        #region Validate Method Tests

        [Fact]
        public void Validate_WithValidValues_ShouldNotThrow()
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);

            // Act & Assert
            var exception = Record.Exception(() => constraints.Validate());
            Assert.Null(exception);
        }

        [Theory]
        [InlineData(0, 10, 8)]
        [InlineData(-1, 10, 8)]
        [InlineData(-100, 10, 8)]
        public void Validate_WithInvalidMaxRows_ShouldThrowArgumentException(int maxRows, int maxBays, int maxTiers)
        {
            // Arrange
            var constraints = new OperationalConstraints(maxRows, maxBays, maxTiers);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.Validate());
            Assert.Contains("MaxRows must be greater than zero", exception.Message);
            Assert.Contains($"Received: {maxRows}", exception.Message);
        }

        [Theory]
        [InlineData(10, 0, 8)]
        [InlineData(10, -1, 8)]
        [InlineData(10, -50, 8)]
        public void Validate_WithInvalidMaxBays_ShouldThrowArgumentException(int maxRows, int maxBays, int maxTiers)
        {
            // Arrange
            var constraints = new OperationalConstraints(maxRows, maxBays, maxTiers);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.Validate());
            Assert.Contains("MaxBays must be greater than zero", exception.Message);
            Assert.Contains($"Received: {maxBays}", exception.Message);
        }

        [Theory]
        [InlineData(10, 15, 0)]
        [InlineData(10, 15, -1)]
        [InlineData(10, 15, -25)]
        public void Validate_WithInvalidMaxTiers_ShouldThrowArgumentException(int maxRows, int maxBays, int maxTiers)
        {
            // Arrange
            var constraints = new OperationalConstraints(maxRows, maxBays, maxTiers);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.Validate());
            Assert.Contains("MaxTiers must be greater than zero", exception.Message);
            Assert.Contains($"Received: {maxTiers}", exception.Message);
        }

        [Theory]
        [InlineData(0, 0, 0)]
        [InlineData(-1, -1, -1)]
        [InlineData(0, -5, 10)]
        [InlineData(-2, 0, -3)]
        public void Validate_WithMultipleInvalidValues_ShouldThrowForFirstInvalidValue(int maxRows, int maxBays, int maxTiers)
        {
            // Arrange
            var constraints = new OperationalConstraints(maxRows, maxBays, maxTiers);

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.Validate());

            // Should throw for MaxRows first (since it's checked first)
            if (maxRows <= 0)
            {
                Assert.Contains("MaxRows must be greater than zero", exception.Message);
            }
        }

        #endregion

        #region ChangeMaxRows Tests

        [Theory]
        [InlineData(1)]
        [InlineData(5)]
        [InlineData(50)]
        [InlineData(100)]
        public void ChangeMaxRows_WithValidValue_ShouldUpdateMaxRows(int newMaxRows)
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);

            // Act
            constraints.ChangeMaxRows(newMaxRows);

            // Assert
            Assert.Equal(newMaxRows, constraints.MaxRows);
            Assert.Equal(15, constraints.MaxBays); // Should not change
            Assert.Equal(8, constraints.MaxTiers);  // Should not change
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        [InlineData(-100)]
        public void ChangeMaxRows_WithInvalidValue_ShouldThrowArgumentException(int newMaxRows)
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);
            int originalMaxRows = constraints.MaxRows;

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.ChangeMaxRows(newMaxRows));
            Assert.Equal("MaxRows must be greater than zero.", exception.Message);

            // Verify original value is unchanged
            Assert.Equal(originalMaxRows, constraints.MaxRows);
        }

        #endregion

        #region ChangeMaxBays Tests

        [Theory]
        [InlineData(1)]
        [InlineData(8)]
        [InlineData(25)]
        [InlineData(200)]
        public void ChangeMaxBays_WithValidValue_ShouldUpdateMaxBays(int newMaxBays)
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);

            // Act
            constraints.ChangeMaxBays(newMaxBays);

            // Assert
            Assert.Equal(10, constraints.MaxRows);   // Should not change
            Assert.Equal(newMaxBays, constraints.MaxBays);
            Assert.Equal(8, constraints.MaxTiers);   // Should not change
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        [InlineData(-50)]
        public void ChangeMaxBays_WithInvalidValue_ShouldThrowArgumentException(int newMaxBays)
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);
            int originalMaxBays = constraints.MaxBays;

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.ChangeMaxBays(newMaxBays));
            Assert.Equal("MaxBays must be greater than zero.", exception.Message);

            // Verify original value is unchanged
            Assert.Equal(originalMaxBays, constraints.MaxBays);
        }

        #endregion

        #region ChangeMaxTiers Tests

        [Theory]
        [InlineData(1)]
        [InlineData(3)]
        [InlineData(15)]
        [InlineData(30)]
        public void ChangeMaxTiers_WithValidValue_ShouldUpdateMaxTiers(int newMaxTiers)
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);

            // Act
            constraints.ChangeMaxTiers(newMaxTiers);

            // Assert
            Assert.Equal(10, constraints.MaxRows);    // Should not change
            Assert.Equal(15, constraints.MaxBays);    // Should not change
            Assert.Equal(newMaxTiers, constraints.MaxTiers);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        [InlineData(-25)]
        public void ChangeMaxTiers_WithInvalidValue_ShouldThrowArgumentException(int newMaxTiers)
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);
            int originalMaxTiers = constraints.MaxTiers;

            // Act & Assert
            var exception = Assert.Throws<ArgumentException>(() => constraints.ChangeMaxTiers(newMaxTiers));
            Assert.Equal("MaxTiers must be greater than zero.", exception.Message);

            // Verify original value is unchanged
            Assert.Equal(originalMaxTiers, constraints.MaxTiers);
        }

        #endregion

        #region Integration Tests

        [Fact]
        public void OperationalConstraints_CompleteWorkflow_ShouldWorkCorrectly()
        {
            // Arrange - Create with valid values
            var constraints = new OperationalConstraints(20, 18, 10);

            // Act & Assert - Initial validation should pass
            constraints.Validate();
            Assert.Equal(20, constraints.MaxRows);
            Assert.Equal(18, constraints.MaxBays);
            Assert.Equal(10, constraints.MaxTiers);

            // Act & Assert - Change values
            constraints.ChangeMaxRows(25);
            constraints.ChangeMaxBays(22);
            constraints.ChangeMaxTiers(12);

            Assert.Equal(25, constraints.MaxRows);
            Assert.Equal(22, constraints.MaxBays);
            Assert.Equal(12, constraints.MaxTiers);

            // Act & Assert - Validation should still pass
            constraints.Validate();
        }

        [Fact]
        public void OperationalConstraints_CreateInvalidThenValidate_ShouldThrow()
        {
            // Arrange - Create with invalid values (constructor allows it)
            var constraints = new OperationalConstraints(0, -5, 10);

            // Act & Assert - Validation should throw
            Assert.Throws<ArgumentException>(() => constraints.Validate());
        }

        [Fact]
        public void OperationalConstraints_CreateValidThenMakeInvalid_ShouldPreventInvalidChange()
        {
            // Arrange
            var constraints = new OperationalConstraints(10, 15, 8);
            constraints.Validate(); // Should pass

            // Act & Assert - Try to make invalid changes
            Assert.Throws<ArgumentException>(() => constraints.ChangeMaxRows(0));
            Assert.Throws<ArgumentException>(() => constraints.ChangeMaxBays(-1));
            Assert.Throws<ArgumentException>(() => constraints.ChangeMaxTiers(-5));

            // Verify original values are preserved
            Assert.Equal(10, constraints.MaxRows);
            Assert.Equal(15, constraints.MaxBays);
            Assert.Equal(8, constraints.MaxTiers);
        }

        #endregion
    }
}
