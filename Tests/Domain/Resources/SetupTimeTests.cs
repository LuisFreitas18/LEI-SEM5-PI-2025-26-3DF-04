using System;
using Xunit;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Tests.Resources
{
    public class SetupTimeTests
    {
        [Theory]
        [InlineData(0)]
        [InlineData(60)]
        [InlineData(300)]
        [InlineData(600)]
        [InlineData(3600)]
        public void Constructor_WithValidSeconds_ShouldCreateSetupTime(int seconds)
        {
            // Act
            var setupTime = new SetupTime(seconds);

            // Assert
            Assert.NotNull(setupTime);
            Assert.Equal(seconds, setupTime.Seconds);
        }

        [Theory]
        [InlineData(-1)]
        [InlineData(-100)]
        [InlineData(-3600)]
        public void Constructor_WithNegativeSeconds_ShouldThrowException(int seconds)
        {
            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => new SetupTime(seconds));
            Assert.Contains("cannot be negative", exception.Message);
        }

        [Theory]
        [InlineData(0, "0 seconds")]
        [InlineData(30, "30 seconds")]
        [InlineData(60, "1 minutes 0 seconds")]
        [InlineData(90, "1 minutes 30 seconds")]
        [InlineData(120, "2 minutes 0 seconds")]
        [InlineData(3600, "1h 0m 0s")]
        [InlineData(3660, "1h 1m 0s")]
        [InlineData(7200, "2h 0m 0s")]
        [InlineData(7320, "2h 2m 0s")]
        [InlineData(3661, "1h 1m 1s")]
        public void GetFormattedTime_WithVariousSeconds_ShouldReturnCorrectFormat(int seconds, string expected)
        {
            // Arrange
            var setupTime = new SetupTime(seconds);

            // Act
            var formatted = setupTime.GetFormattedTime();

            // Assert
            Assert.Equal(expected, formatted);
        }

        [Fact]
        public void Equals_WithSameSeconds_ShouldReturnTrue()
        {
            // Arrange
            var setupTime1 = new SetupTime(300);
            var setupTime2 = new SetupTime(300);

            // Act
            var result = setupTime1.Equals(setupTime2);

            // Assert
            Assert.True(result);
        }

        [Fact]
        public void Equals_WithDifferentSeconds_ShouldReturnFalse()
        {
            // Arrange
            var setupTime1 = new SetupTime(300);
            var setupTime2 = new SetupTime(600);

            // Act
            var result = setupTime1.Equals(setupTime2);

            // Assert
            Assert.False(result);
        }

        [Fact]
        public void GetHashCode_WithSameSeconds_ShouldReturnSameHashCode()
        {
            // Arrange
            var setupTime1 = new SetupTime(300);
            var setupTime2 = new SetupTime(300);

            // Act
            var hashCode1 = setupTime1.GetHashCode();
            var hashCode2 = setupTime2.GetHashCode();

            // Assert
            Assert.Equal(hashCode1, hashCode2);
        }

        [Fact]
        public void Constructor_WithLargeSetupTime_ShouldCreateSetupTime()
        {
            // Arrange
            int largeTime = 86400; // 24 hours

            // Act
            var setupTime = new SetupTime(largeTime);

            // Assert
            Assert.Equal(largeTime, setupTime.Seconds);
        }
    }
}
