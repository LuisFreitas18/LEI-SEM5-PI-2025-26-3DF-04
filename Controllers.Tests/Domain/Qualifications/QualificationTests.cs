using System;
using Xunit;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Domain.Qualifications
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = classe
    /// Testa a classe Qualification isoladamente
    /// </summary>
    public class QualificationTests
    {
        [Fact]
        public void Constructor_WithValidData_CreatesQualification()
        {
            // Arrange
            var code = "GRETA";
            var name = new QualificationName("Operador Grua");

            // Act
            var qualification = new Qualification(code, name);

            // Assert
            Assert.NotNull(qualification);
            Assert.Equal("GRETA", qualification.Code);
            Assert.Equal(name, qualification.Name);
        }

        [Fact]
        public void Constructor_WithEmptyCode_ThrowsException()
        {
            // Arrange
            var name = new QualificationName("Operador Grua");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new Qualification("", name));
        }

        [Fact]
        public void Constructor_WithNullName_ThrowsException()
        {
            // Arrange
            var code = "GRETA";

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new Qualification(code, null));
        }

        [Fact]
        public void Constructor_NormalizesCodeToUpperCase()
        {
            // Arrange
            var code = "greta";
            var name = new QualificationName("Operador Grua");

            // Act
            var qualification = new Qualification(code, name);

            // Assert
            Assert.Equal("GRETA", qualification.Code);
        }

        [Fact]
        public void Constructor_WithInvalidCharacters_ThrowsException()
        {
            // Arrange
            var code = "GRETA@123";
            var name = new QualificationName("Operador Grua");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new Qualification(code, name));
        }

        [Fact]
        public void Constructor_WithCodeTooLong_ThrowsException()
        {
            // Arrange
            var code = "VERYLONGCODENAME123";
            var name = new QualificationName("Operador Grua");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new Qualification(code, name));
        }

        [Fact]
        public void UpdateName_WithValidName_UpdatesSuccessfully()
        {
            // Arrange
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            var newName = new QualificationName("Operador Guindaste");

            // Act
            qualification.UpdateName(newName);

            // Assert
            Assert.Equal(newName, qualification.Name);
        }

        [Fact]
        public void UpdateName_WithNull_ThrowsException()
        {
            // Arrange
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                qualification.UpdateName(null));
        }

        [Fact]
        public void UpdateCode_WithValidCode_UpdatesSuccessfully()
        {
            // Arrange
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));

            // Act
            qualification.UpdateCode("FORKLIFT");

            // Assert
            Assert.Equal("FORKLIFT", qualification.Code);
        }
    }
}
