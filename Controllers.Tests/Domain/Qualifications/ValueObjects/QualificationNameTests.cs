using System;
using Xunit;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Domain.Qualifications.ValueObjects
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = classe (value object)
    /// </summary>
    public class QualificationNameTests
    {
        [Fact]
        public void Constructor_WithValidSingleWord_CreatesQualificationName()
        {
            // Arrange & Act
            var qualName = new QualificationName("Soldador");

            // Assert
            Assert.NotNull(qualName);
            Assert.Equal("Soldador", qualName.Value);
        }

        [Fact]
        public void Constructor_WithValidMultipleWords_CreatesQualificationName()
        {
            // Arrange & Act
            var qualName = new QualificationName("Operador de Grua");

            // Assert
            Assert.NotNull(qualName);
            Assert.Equal("Operador de Grua", qualName.Value);
        }

        [Fact]
        public void Constructor_WithEmptyString_ThrowsException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new QualificationName(""));
        }

        [Fact]
        public void Constructor_WithWhitespace_ThrowsException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new QualificationName("   "));
        }

        [Fact]
        public void Constructor_NormalizesMultipleSpaces()
        {
            // Arrange & Act
            var qualName = new QualificationName("Operador    de     Grua");

            // Assert
            Assert.Equal("Operador de Grua", qualName.Value);
        }

        [Fact]
        public void Constructor_TrimsWhitespace()
        {
            // Arrange & Act
            var qualName = new QualificationName("  Operador de Grua  ");

            // Assert
            Assert.Equal("Operador de Grua", qualName.Value);
        }

        [Fact]
        public void Constructor_WithTooLongName_ThrowsException()
        {
            // Arrange
            var longName = new string('A', 151);

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new QualificationName(longName));
        }

        [Fact]
        public void Equals_WithSameValue_ReturnsTrue()
        {
            // Arrange
            var name1 = new QualificationName("Soldador");
            var name2 = new QualificationName("Soldador");

            // Act & Assert
            Assert.Equal(name1, name2);
        }

        [Fact]
        public void Equals_WithDifferentValue_ReturnsFalse()
        {
            // Arrange
            var name1 = new QualificationName("Soldador");
            var name2 = new QualificationName("Operador");

            // Act & Assert
            Assert.NotEqual(name1, name2);
        }
    }
}
