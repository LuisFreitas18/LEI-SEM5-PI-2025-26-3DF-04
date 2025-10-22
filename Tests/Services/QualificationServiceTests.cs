using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Services
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = agregado e 2 ou + camadas
    /// Testa o QualificationService com repository mockado
    /// </summary>
    public class QualificationServiceTests
    {
        private readonly Mock<IQualificationRepository> _mockRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly QualificationService _service;

        public QualificationServiceTests()
        {
            _mockRepo = new Mock<IQualificationRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _service = new QualificationService(_mockUnitOfWork.Object, _mockRepo.Object);
        }

        [Fact]
        public async Task GetAllAsync_ReturnsAllQualifications()
        {
            // Arrange
            var qualifications = new List<Qualification>
            {
                new Qualification("GRETA", new QualificationName("Operador Grua")),
                new Qualification("FORKLIFT", new QualificationName("Empilhador"))
            };
            _mockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(qualifications);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
            _mockRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithValidCode_ReturnsQualification()
        {
            // Arrange
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            _mockRepo.Setup(r => r.GetByCodeAsync(It.IsAny<string>())).ReturnsAsync(qualification);

            // Act
            var result = await _service.GetByCodeAsync("GRETA");

            // Assert
            Assert.NotNull(result);
            Assert.Equal("GRETA", result.Code);
            _mockRepo.Verify(r => r.GetByCodeAsync(It.IsAny<string>()), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithInvalidCode_ReturnsNull()
        {
            // Arrange
            _mockRepo.Setup(r => r.GetByCodeAsync(It.IsAny<string>())).ReturnsAsync((Qualification)null);

            // Act
            var result = await _service.GetByCodeAsync("INVALID");

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task AddAsync_WithValidData_CreatesQualification()
        {
            // Arrange
            var dto = new CreatingQualificationDto("GRETA", "Operador Grua");
            _mockRepo.Setup(r => r.ExistsWithCodeAsync(It.IsAny<string>())).ReturnsAsync(false);
            _mockRepo.Setup(r => r.AddAsync(It.IsAny<Qualification>())).ReturnsAsync((Qualification q) => q);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("GRETA", result.Code);
            Assert.Equal("Operador Grua", result.Name);
            _mockRepo.Verify(r => r.AddAsync(It.IsAny<Qualification>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddAsync_WithDuplicateCode_ThrowsException()
        {
            // Arrange
            var dto = new CreatingQualificationDto("GRETA", "Operador Grua");
            _mockRepo.Setup(r => r.ExistsWithCodeAsync(It.IsAny<string>())).ReturnsAsync(true);

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
        }

        [Fact]
        public async Task UpdateAsync_WithValidData_UpdatesQualification()
        {
            // Arrange
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            var dto = new CreatingQualificationDto
            {
                Code = "GRETA",
                Name = "Operador de Grua Atualizado"
            };

            _mockRepo.Setup(r => r.GetByCodeAsync(It.IsAny<string>())).ReturnsAsync(qualification);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync("GRETA", dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Operador de Grua Atualizado", result.Name);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingQualification_ReturnsNull()
        {
            // Arrange
            var dto = new CreatingQualificationDto
            {
                Code = "INVALID",
                Name = "Test"
            };
            _mockRepo.Setup(r => r.GetByCodeAsync(It.IsAny<string>())).ReturnsAsync((Qualification)null);

            // Act
            var result = await _service.UpdateAsync("INVALID", dto);

            // Assert
            Assert.Null(result);
        }
    }
}
