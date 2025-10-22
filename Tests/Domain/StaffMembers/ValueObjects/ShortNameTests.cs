using System;
using Xunit;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Domain.StaffMembers.ValueObjects
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = classe (value object)
    /// </summary>
    public class ShortNameTests
    {
        [Fact]
        public void Constructor_WithValidName_CreatesShortName()
        {
            // Arrange & Act
            var shortName = new ShortName("João Silva");

            // Assert
            Assert.NotNull(shortName);
            Assert.Equal("João Silva", shortName.Value);
        }

        [Fact]
        public void Constructor_WithEmptyString_ThrowsException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new ShortName(""));
        }

        [Fact]
        public void Constructor_WithWhitespace_ThrowsException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new ShortName("   "));
        }

        [Fact]
        public void Constructor_TrimsWhitespace()
        {
            // Arrange & Act
            var shortName = new ShortName("  João Silva  ");

            // Assert
            Assert.Equal("João Silva", shortName.Value);
        }

        [Fact]
        public void Equals_WithSameValue_ReturnsTrue()
        {
            // Arrange
            var name1 = new ShortName("João Silva");
            var name2 = new ShortName("João Silva");

            // Act & Assert
            Assert.Equal(name1.Value, name2.Value);
        }

        [Fact]
        public void Equals_WithDifferentValue_ReturnsFalse()
        {
            // Arrange
            var name1 = new ShortName("João Silva");
            var name2 = new ShortName("Maria Santos");

            // Act & Assert
            Assert.NotEqual(name1.Value, name2.Value);
        }
    }
}
