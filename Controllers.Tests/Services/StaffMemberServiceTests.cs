using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Services
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = agregado e 2 ou + camadas
    /// Testa o StaffMemberService com repository mockado
    /// </summary>
    public class StaffMemberServiceTests
    {
        private readonly Mock<IStaffMemberRepository> _mockRepo;
        private readonly Mock<IQualificationRepository> _mockQualRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly StaffMemberService _service;

        public StaffMemberServiceTests()
        {
            _mockRepo = new Mock<IStaffMemberRepository>();
            _mockQualRepo = new Mock<IQualificationRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _service = new StaffMemberService(_mockUnitOfWork.Object, _mockRepo.Object, _mockQualRepo.Object);
        }

        [Fact]
        public async Task GetAllAsync_ReturnsAllStaffMembers()
        {
            // Arrange
            var staffList = new List<StaffMember>
            {
                CreateStaffMember("João Silva", "joao@port.com"),
                CreateStaffMember("Maria Santos", "maria@port.com")
            };
            _mockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
            _mockRepo.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithValidId_ReturnsStaffMember()
        {
            // Arrange
            var staff = CreateStaffMember("João Silva", "joao@port.com");
            _mockRepo.Setup(r => r.GetByIdAsync(It.IsAny<StaffId>())).ReturnsAsync(staff);

            // Act
            var result = await _service.GetByIdAsync(staff.Id);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("João Silva", result.ShortName);
            _mockRepo.Verify(r => r.GetByIdAsync(It.IsAny<StaffId>()), Times.Once);
        }

        [Fact]
        public async Task GetByIdAsync_WithInvalidId_ReturnsNull()
        {
            // Arrange
            _mockRepo.Setup(r => r.GetByIdAsync(It.IsAny<StaffId>())).ReturnsAsync((StaffMember)null);

            // Act
            var result = await _service.GetByIdAsync(new StaffId(Guid.NewGuid().ToString()));

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task AddAsync_WithValidData_CreatesStaffMember()
        {
            // Arrange
            var dto = new CreatingStaffMemberDto
            {
                ShortName = "João Silva",
                Email = "joao@port.com",
                Phone = "351912345678",
                StartDay = DayOfWeek.Monday,
                EndDay = DayOfWeek.Friday,
                StartHour = new TimeSpan(9, 0, 0),
                EndHour = new TimeSpan(18, 0, 0),
                Qualifications = new List<string> { "GRETA" }
            };

            _mockRepo.Setup(r => r.ExistsWithEmailAsync(It.IsAny<string>())).ReturnsAsync(false);
            _mockQualRepo.Setup(r => r.GetByCodeAsync("GRETA"))
                .ReturnsAsync(new Qualification("GRETA", new QualificationName("Operador Grua")));
            _mockRepo.Setup(r => r.AddAsync(It.IsAny<StaffMember>())).ReturnsAsync((StaffMember s) => s);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("João Silva", result.ShortName);
            Assert.Single(result.Qualifications);
            _mockRepo.Verify(r => r.AddAsync(It.IsAny<StaffMember>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task AddAsync_WithDuplicateEmail_ThrowsException()
        {
            // Arrange
            var dto = new CreatingStaffMemberDto
            {
                ShortName = "João Silva",
                Email = "joao@port.com",
                Phone = "351912345678",
                StartDay = DayOfWeek.Monday,
                EndDay = DayOfWeek.Friday,
                StartHour = new TimeSpan(9, 0, 0),
                EndHour = new TimeSpan(18, 0, 0)
            };

            _mockRepo.Setup(r => r.ExistsWithEmailAsync(It.IsAny<string>())).ReturnsAsync(true);

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
        }

        [Fact]
        public async Task AddAsync_WithInvalidQualification_ThrowsException()
        {
            // Arrange
            var dto = new CreatingStaffMemberDto
            {
                ShortName = "João Silva",
                Email = "joao@port.com",
                Phone = "351912345678",
                StartDay = DayOfWeek.Monday,
                EndDay = DayOfWeek.Friday,
                StartHour = new TimeSpan(9, 0, 0),
                EndHour = new TimeSpan(18, 0, 0),
                Qualifications = new List<string> { "INVALID" }
            };

            _mockRepo.Setup(r => r.ExistsWithEmailAsync(It.IsAny<string>())).ReturnsAsync(false);
            _mockQualRepo.Setup(r => r.GetByCodeAsync("INVALID")).ReturnsAsync((Qualification)null);

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => 
                _service.AddAsync(dto));
        }

        [Fact]
        public async Task AddQualificationAsync_WithValidQualification_AddsSuccessfully()
        {
            // Arrange
            var staff = CreateStaffMember("João Silva", "joao@port.com");
            var qualification = new Qualification("FORKLIFT", new QualificationName("Empilhador"));

            _mockRepo.Setup(r => r.GetByIdAsync(It.IsAny<StaffId>())).ReturnsAsync(staff);
            _mockQualRepo.Setup(r => r.GetByCodeAsync("FORKLIFT")).ReturnsAsync(qualification);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddQualificationAsync(staff.Id.AsString(), "FORKLIFT");

            // Assert
            Assert.NotNull(result);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task RemoveQualificationAsync_WithExistingQualification_RemovesSuccessfully()
        {
            // Arrange
            var staff = CreateStaffMember("João Silva", "joao@port.com");
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            staff.AddQualification(qualification);

            _mockRepo.Setup(r => r.GetByIdAsync(It.IsAny<StaffId>())).ReturnsAsync(staff);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.RemoveQualificationAsync(staff.Id.AsString(), "GRETA");

            // Assert
            Assert.NotNull(result);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        private StaffMember CreateStaffMember(string name, string email)
        {
            var id = new StaffId(Guid.NewGuid().ToString());
            var shortName = new ShortName(name);
            var staffEmail = new StaffEmail(email);
            var phone = new StaffPhone("351912345678");
            var window = new OperationalWindow(DayOfWeek.Monday, DayOfWeek.Friday,
                new TimeSpan(9, 0, 0), new TimeSpan(18, 0, 0));

            return new StaffMember(id, shortName, staffEmail, phone, window);
        }
    }
}

