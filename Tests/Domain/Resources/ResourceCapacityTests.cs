using System;
using Xunit;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Tests.Resources
{
    public class ResourceCapacityTests
    {
        [Fact]
        public void Constructor_WithValidCraneCapacity_ShouldCreateResourceCapacity()
        {
            // Act
            var capacity = new ResourceCapacity(craneContainersPerHour: 20);

            // Assert
            Assert.NotNull(capacity);
            Assert.Equal(20, capacity.CraneContainersPerHour);
            Assert.Null(capacity.TruckContainersPerTrip);
            Assert.Null(capacity.TruckAverageSpeedPerHour);
        }

        [Fact]
        public void Constructor_WithValidTruckCapacity_ShouldCreateResourceCapacity()
        {
            // Act
            var capacity = new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60);

            // Assert
            Assert.NotNull(capacity);
            Assert.Equal(2, capacity.TruckContainersPerTrip);
            Assert.Equal(60, capacity.TruckAverageSpeedPerHour);
            Assert.Null(capacity.CraneContainersPerHour);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        [InlineData(-100)]
        public void Constructor_WithNegativeOrZeroCraneCapacity_ShouldThrowException(double value)
        {
            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                new ResourceCapacity(craneContainersPerHour: value));
            Assert.Contains("positive", exception.Message);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        public void Constructor_WithNegativeOrZeroTruckContainers_ShouldThrowException(double value)
        {
            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                new ResourceCapacity(truckContainersPerTrip: value, truckAverageSpeedPerHour: 60));
            Assert.Contains("positive", exception.Message);
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        public void Constructor_WithNegativeOrZeroTruckSpeed_ShouldThrowException(double value)
        {
            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: value));
            Assert.Contains("positive", exception.Message);
        }

        [Fact]
        public void Equals_WithSameCraneCapacity_ShouldReturnTrue()
        {
            // Arrange
            var capacity1 = new ResourceCapacity(craneContainersPerHour: 20);
            var capacity2 = new ResourceCapacity(craneContainersPerHour: 20);

            // Act
            var result = capacity1.Equals(capacity2);

            // Assert
            Assert.True(result);
        }

        [Fact]
        public void Equals_WithDifferentValues_ShouldReturnFalse()
        {
            // Arrange
            var capacity1 = new ResourceCapacity(craneContainersPerHour: 20);
            var capacity2 = new ResourceCapacity(craneContainersPerHour: 30);

            // Act
            var result = capacity1.Equals(capacity2);

            // Assert
            Assert.False(result);
        }

        [Fact]
        public void ValidateForResourceType_WithTruckType_ShouldRequireTruckCapacities()
        {
            // Arrange
            var capacity = new ResourceCapacity(craneContainersPerHour: 20); // Wrong capacity for truck
            var type = new ResourceType(MovableResourceType.Truck);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                capacity.ValidateForResourceType(type));
            Assert.Contains("Truck", exception.Message);
        }

        [Fact]
        public void ValidateForResourceType_WithYardCraneType_ShouldRequireCraneCapacity()
        {
            // Arrange
            var capacity = new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60); // Wrong for crane
            var type = new ResourceType(MovableResourceType.YardCrane);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                capacity.ValidateForResourceType(type));
            Assert.Contains("Crane", exception.Message);
        }

        [Fact]
        public void ValidateForResourceType_WithSTSCraneType_ShouldRequireCraneCapacity()
        {
            // Arrange
            var capacity = new ResourceCapacity(truckContainersPerTrip: 2, truckAverageSpeedPerHour: 60); // Wrong for crane
            var type = new ResourceType(StaticResourceType.STS_Crane);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => 
                capacity.ValidateForResourceType(type));
            Assert.Contains("Crane", exception.Message);
        }
    }
}
