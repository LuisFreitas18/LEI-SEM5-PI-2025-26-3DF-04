using System;
using Xunit;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Tests.Resources
{
    public class ResourceDescriptionTests
    {
        [Theory]
        [InlineData("Simple description")]
        [InlineData("This is a longer description with more details")]
        [InlineData("Description with numbers 123")]
        [InlineData("Description with special chars: @#$%")]
        public void Constructor_WithValidDescription_ShouldCreateResourceDescription(string description)
        {
            // Act
            var resourceDescription = new ResourceDescription(description);

            // Assert
            Assert.NotNull(resourceDescription);
            Assert.Equal(description, resourceDescription.Value);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void Constructor_WithNullOrEmptyDescription_ShouldThrowException(string description)
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => new ResourceDescription(description));
        }

        [Fact]
        public void Constructor_WithDescriptionExceeding500Characters_ShouldThrowException()
        {
            // Arrange
            var longDescription = new string('A', 501);

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(() => new ResourceDescription(longDescription));
            Assert.Contains("500 characters", exception.Message);
        }

        [Fact]
        public void Constructor_WithDescriptionExactly500Characters_ShouldCreateResourceDescription()
        {
            // Arrange
            var description = new string('A', 500);

            // Act
            var resourceDescription = new ResourceDescription(description);

            // Assert
            Assert.NotNull(resourceDescription);
            Assert.Equal(description, resourceDescription.Value);
        }

        [Fact]
        public void Equals_WithSameDescription_ShouldReturnTrue()
        {
            // Arrange
            var description1 = new ResourceDescription("Test Description");
            var description2 = new ResourceDescription("Test Description");

            // Act
            var result = description1.Equals(description2);

            // Assert
            Assert.True(result);
        }

        [Fact]
        public void Equals_WithDifferentDescription_ShouldReturnFalse()
        {
            // Arrange
            var description1 = new ResourceDescription("Test Description 1");
            var description2 = new ResourceDescription("Test Description 2");

            // Act
            var result = description1.Equals(description2);

            // Assert
            Assert.False(result);
        }

        [Fact]
        public void GetHashCode_WithSameDescription_ShouldReturnSameHashCode()
        {
            // Arrange
            var description1 = new ResourceDescription("Test Description");
            var description2 = new ResourceDescription("Test Description");

            // Act
            var hashCode1 = description1.GetHashCode();
            var hashCode2 = description2.GetHashCode();

            // Assert
            Assert.Equal(hashCode1, hashCode2);
        }
    }
}
