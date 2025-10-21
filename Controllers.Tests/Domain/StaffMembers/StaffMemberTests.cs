using System;
using Xunit;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Shared;

namespace Controllers.Tests.Domain.StaffMembers
{
    /// <summary>
    /// Testes funcionais de caixa opaca com SUT = classe
    /// Testa a classe StaffMember isoladamente
    /// </summary>
    public class StaffMemberTests
    {
        [Fact]
        public void Constructor_WithValidData_CreatesStaffMember()
        {
            // Arrange
            var id = new StaffId(Guid.NewGuid().ToString());
            var name = new ShortName("João Silva");
            var email = new StaffEmail("joao@port.com");
            var phone = new StaffPhone("351912345678");
            var window = new OperationalWindow(DayOfWeek.Monday, DayOfWeek.Friday, 
                new TimeSpan(9, 0, 0), new TimeSpan(18, 0, 0));

            // Act
            var staff = new StaffMember(id, name, email, phone, window);

            // Assert
            Assert.NotNull(staff);
            Assert.Equal(id, staff.Id);
            Assert.Equal(name, staff.ShortName);
            Assert.Equal(email, staff.Email);
            Assert.Equal(phone, staff.Phone);
            Assert.Equal(StaffStatus.Available, staff.Status);
        }

        [Fact]
        public void Constructor_WithNullId_ThrowsException()
        {
            // Arrange
            var name = new ShortName("João Silva");
            var email = new StaffEmail("joao@port.com");
            var phone = new StaffPhone("351912345678");
            var window = new OperationalWindow(DayOfWeek.Monday, DayOfWeek.Friday, 
                new TimeSpan(9, 0, 0), new TimeSpan(18, 0, 0));

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new StaffMember(null, name, email, phone, window));
        }

        [Fact]
        public void Constructor_WithNullName_ThrowsException()
        {
            // Arrange
            var id = new StaffId(Guid.NewGuid().ToString());
            var email = new StaffEmail("joao@port.com");
            var phone = new StaffPhone("351912345678");
            var window = new OperationalWindow(DayOfWeek.Monday, DayOfWeek.Friday, 
                new TimeSpan(9, 0, 0), new TimeSpan(18, 0, 0));

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                new StaffMember(id, null, email, phone, window));
        }

        [Fact]
        public void AddQualification_WithValidQualification_AddsSuccessfully()
        {
            // Arrange
            var staff = CreateValidStaffMember();
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));

            // Act
            staff.AddQualification(qualification);

            // Assert
            Assert.Contains(qualification, staff.GetQualifications());
        }

        [Fact]
        public void AddQualification_WithDuplicate_ThrowsException()
        {
            // Arrange
            var staff = CreateValidStaffMember();
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            staff.AddQualification(qualification);

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                staff.AddQualification(qualification));
        }

        [Fact]
        public void RemoveQualification_WithExistingQualification_RemovesSuccessfully()
        {
            // Arrange
            var staff = CreateValidStaffMember();
            var qualification = new Qualification("GRETA", new QualificationName("Operador Grua"));
            staff.AddQualification(qualification);

            // Act
            staff.RemoveQualification(new QualificationCode("GRETA"));

            // Assert
            Assert.DoesNotContain(qualification, staff.GetQualifications());
        }

        [Fact]
        public void RemoveQualification_WithNonExistingQualification_ThrowsException()
        {
            // Arrange
            var staff = CreateValidStaffMember();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                staff.RemoveQualification(new QualificationCode("NONEXISTENT")));
        }

        [Fact]
        public void SetUnavailable_ChangesStatusToUnavailable()
        {
            // Arrange
            var staff = CreateValidStaffMember();

            // Act
            staff.SetUnavailable();

            // Assert
            Assert.Equal(StaffStatus.Unavailable, staff.Status);
        }

        [Fact]
        public void SetAvailable_ChangesStatusToAvailable()
        {
            // Arrange
            var staff = CreateValidStaffMember();
            staff.SetUnavailable();

            // Act
            staff.SetAvailable();

            // Assert
            Assert.Equal(StaffStatus.Available, staff.Status);
        }

        [Fact]
        public void Deactivate_WithReason_ChangesStatusToInactive()
        {
            // Arrange
            var staff = CreateValidStaffMember();

            // Act
            staff.Deactivate("Saiu da empresa");

            // Assert
            Assert.Equal(StaffStatus.Inactive, staff.Status);
            Assert.NotNull(staff.AuditRecord);
        }

        [Fact]
        public void Deactivate_WhenAlreadyInactive_ThrowsException()
        {
            // Arrange
            var staff = CreateValidStaffMember();
            staff.Deactivate("Saiu da empresa");

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                staff.Deactivate("Tentativa duplicada"));
        }

        [Fact]
        public void ChangeEmail_WithValidEmail_UpdatesEmail()
        {
            // Arrange
            var staff = CreateValidStaffMember();
            var newEmail = new StaffEmail("novo@port.com");

            // Act
            staff.ChangeEmail(newEmail);

            // Assert
            Assert.Equal(newEmail, staff.Email);
        }

        [Fact]
        public void ChangeEmail_WithNull_ThrowsException()
        {
            // Arrange
            var staff = CreateValidStaffMember();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => 
                staff.ChangeEmail(null));
        }

        private StaffMember CreateValidStaffMember()
        {
            var id = new StaffId(Guid.NewGuid().ToString());
            var name = new ShortName("João Silva");
            var email = new StaffEmail("joao@port.com");
            var phone = new StaffPhone("351912345678");
            var window = new OperationalWindow(DayOfWeek.Monday, DayOfWeek.Friday, 
                new TimeSpan(9, 0, 0), new TimeSpan(18, 0, 0));

            return new StaffMember(id, name, email, phone, window);
        }
    }
}

