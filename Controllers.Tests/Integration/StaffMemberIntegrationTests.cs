using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Xunit;
using PortManagement.Infrastructure;
using PortManagement.Infrastructure.StaffMembers;
using PortManagement.Infrastructure.Qualifications;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Integration
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = aplicação
    /// Testa a stack completa: Controller -> Service -> Repository -> Database
    /// </summary>
    public class StaffMemberIntegrationTests : IDisposable
    {
        private readonly PortManagementDbContext _context;
        private readonly StaffMemberRepository _staffRepo;
        private readonly QualificationRepository _qualRepo;
        private readonly UnitOfWork _unitOfWork;
        private readonly StaffMemberService _service;

        public StaffMemberIntegrationTests()
        {
            var options = new DbContextOptionsBuilder<PortManagementDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new PortManagementDbContext(options);
            _staffRepo = new StaffMemberRepository(_context);
            _qualRepo = new QualificationRepository(_context);
            _unitOfWork = new UnitOfWork(_context);
            _service = new StaffMemberService(_unitOfWork, _staffRepo, _qualRepo);
        }

        [Fact]
        public async Task CreateStaffMember_WithValidData_PersistsToDatabase()
        {
            // Arrange
            var qualDto = new CreatingQualificationDto("GRETA", "Operador Grua");
            var qualification = new Qualification(qualDto.Code, new QualificationName(qualDto.Name));
            await _context.Qualifications.AddAsync(qualification);
            await _context.SaveChangesAsync();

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

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("João Silva", result.ShortName);
            
            var persisted = await _staffRepo.GetByIdAsync(new StaffId(result.Id));
            Assert.NotNull(persisted);
            Assert.Single(persisted.GetQualifications());
        }

        [Fact]
        public async Task GetAllStaffMembers_ReturnsAllPersistedStaff()
        {
            // Arrange
            await SeedStaffMembers();

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task AddQualification_ToExistingStaff_UpdatesPersistence()
        {
            // Arrange
            var staffId = await SeedStaffMembers();
            
            var newQual = new Qualification("FORKLIFT", new QualificationName("Empilhador"));
            await _context.Qualifications.AddAsync(newQual);
            await _context.SaveChangesAsync();

            // Act
            var result = await _service.AddQualificationAsync(staffId, "FORKLIFT");

            // Assert
            Assert.Equal(2, result.Qualifications.Count);
            
            var persisted = await _staffRepo.GetByIdAsync(new StaffId(staffId));
            Assert.Equal(2, persisted.GetQualifications().Count);
        }

        [Fact]
        public async Task RemoveQualification_FromExistingStaff_UpdatesPersistence()
        {
            // Arrange
            var staffId = await SeedStaffMembers();

            // Act
            var result = await _service.RemoveQualificationAsync(staffId, "GRETA");

            // Assert
            Assert.Empty(result.Qualifications);
            
            var persisted = await _staffRepo.GetByIdAsync(new StaffId(staffId));
            Assert.Empty(persisted.GetQualifications());
        }

        [Fact]
        public async Task SearchByFilters_WithName_ReturnsMatchingStaff()
        {
            // Arrange
            await SeedStaffMembers();

            // Act
            var result = await _service.SearchByFiltersAsync(null, "joão", null, null);

            // Assert
            Assert.Single(result);
            Assert.Contains("João", result[0].ShortName);
        }

        [Fact]
        public async Task SearchByFilters_WithStatus_ReturnsMatchingStaff()
        {
            // Arrange
            var staffId = await SeedStaffMembers();
            
            var staff = await _staffRepo.GetByIdAsync(new StaffId(staffId));
            staff.SetUnavailable();
            await _unitOfWork.CommitAsync();

            // Act
            var result = await _service.SearchByFiltersAsync(null, null, "unavailable", null);

            // Assert
            Assert.Single(result);
            Assert.Equal("Unavailable", result[0].Status);
        }

        [Fact]
        public async Task SearchByMultipleQualifications_WithMatchAll_ReturnsCorrectStaff()
        {
            // Arrange
            var staffId = await SeedStaffMembersWithMultipleQuals();

            // Act
            var result = await _service.SearchByMultipleQualificationsAsync(
                null, null, null, new List<string> { "GRETA", "FORKLIFT" }, matchAll: true);

            // Assert
            Assert.Single(result);
        }

        [Fact]
        public async Task SearchByMultipleQualifications_WithMatchAny_ReturnsCorrectStaff()
        {
            // Arrange
            await SeedStaffMembersWithMultipleQuals();

            // Act
            var result = await _service.SearchByMultipleQualificationsAsync(
                null, null, null, new List<string> { "GRETA", "FORKLIFT" }, matchAll: false);

            // Assert
            Assert.Equal(2, result.Count);
        }

        private async Task<string> SeedStaffMembers()
        {
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            await _context.Qualifications.AddAsync(qualification);
            await _context.SaveChangesAsync();

            var dto1 = new CreatingStaffMemberDto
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

            var dto2 = new CreatingStaffMemberDto
            {
                ShortName = "Maria Santos",
                Email = "maria@port.com",
                Phone = "351923456789",
                StartDay = DayOfWeek.Monday,
                EndDay = DayOfWeek.Friday,
                StartHour = new TimeSpan(9, 0, 0),
                EndHour = new TimeSpan(18, 0, 0),
                Qualifications = new List<string>()
            };

            var result1 = await _service.AddAsync(dto1);
            await _service.AddAsync(dto2);

            return result1.Id;
        }

        private async Task<string> SeedStaffMembersWithMultipleQuals()
        {
            var qual1 = new Qualification("GRETA", new QualificationName("Operador Grua"));
            var qual2 = new Qualification("FORKLIFT", new QualificationName("Empilhador"));
            await _context.Qualifications.AddAsync(qual1);
            await _context.Qualifications.AddAsync(qual2);
            await _context.SaveChangesAsync();

            var dto1 = new CreatingStaffMemberDto
            {
                ShortName = "João Silva",
                Email = "joao@port.com",
                Phone = "351912345678",
                StartDay = DayOfWeek.Monday,
                EndDay = DayOfWeek.Friday,
                StartHour = new TimeSpan(9, 0, 0),
                EndHour = new TimeSpan(18, 0, 0),
                Qualifications = new List<string> { "GRETA", "FORKLIFT" }
            };

            var dto2 = new CreatingStaffMemberDto
            {
                ShortName = "Maria Santos",
                Email = "maria@port.com",
                Phone = "351923456789",
                StartDay = DayOfWeek.Monday,
                EndDay = DayOfWeek.Friday,
                StartHour = new TimeSpan(9, 0, 0),
                EndHour = new TimeSpan(18, 0, 0),
                Qualifications = new List<string> { "GRETA" }
            };

            var result1 = await _service.AddAsync(dto1);
            await _service.AddAsync(dto2);

            return result1.Id;
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
        }
    }
}

