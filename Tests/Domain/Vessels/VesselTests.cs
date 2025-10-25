using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Shared;

namespace Tests.Domain.Vessels
{
    public class VesselTests
    {
        private readonly VesselTypeId _validVesselTypeId = new VesselTypeId(Guid.NewGuid());
        private readonly VesselPersonnel _validCaptain = new VesselPersonnel("Captain Smith", "Master");
        private readonly List<VesselPersonnel> _validCrew = new List<VesselPersonnel>
        {
            new VesselPersonnel("John Doe", "Engineer"),
            new VesselPersonnel("Jane Smith", "Officer")
        };

        #region Constructor Tests

        [Fact]
        public void Constructor_WithValidData_ShouldCreateVessel()
        {
            // Arrange & Act
            var vessel = new Vessel(
                "Test Vessel",
                "1234567", // Valid IMO
                "Test Owner",
                _validCaptain,
                _validCrew,
                null, // No safety crew
                _validVesselTypeId
            );

            // Assert
            Assert.Equal("Test Vessel", vessel.VesselName);
            Assert.Equal("1234567", vessel.IMONumber);
            Assert.Equal("Test Owner", vessel.Owner);
            Assert.Equal(_validCaptain, vessel.Captain);
            Assert.Equal(2, vessel.Crew.Count);
            Assert.Empty(vessel.SafetyCrew);
            Assert.Equal(_validVesselTypeId, vessel.VesselTypeId);
            Assert.NotEqual(Guid.Empty, vessel.Id.AsGuid());
        }

        [Fact]
        public void Constructor_WithSafetyCrew_ShouldCreateVessel()
        {
            // Arrange
            var safetyCrew = new List<VesselPersonnel>
            {
                new VesselPersonnel("Safety Officer", "Safety")
            };

            // Act
            var vessel = new Vessel(
                "Test Vessel",
                "1234567",
                "Test Owner",
                _validCaptain,
                _validCrew,
                safetyCrew,
                _validVesselTypeId
            );

            // Assert
            Assert.Single(vessel.SafetyCrew);
            Assert.Equal("Safety Officer", vessel.SafetyCrew[0].Name);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void Constructor_WithInvalidVesselName_ShouldThrowException(string vesselName)
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel(vesselName, "1234567", "Owner", _validCaptain, _validCrew, null, _validVesselTypeId));
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        [InlineData("123456")] // Too short
        [InlineData("12345678")] // Too long
        [InlineData("ABCDEFG")] // Non-numeric
        [InlineData("1234568")] // Invalid check digit
        public void Constructor_WithInvalidIMONumber_ShouldThrowException(string imoNumber)
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test Vessel", imoNumber, "Owner", _validCaptain, _validCrew, null, _validVesselTypeId));
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void Constructor_WithInvalidOwner_ShouldThrowException(string owner)
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test Vessel", "1234567", owner, _validCaptain, _validCrew, null, _validVesselTypeId));
        }

        [Fact]
        public void Constructor_WithNullCaptain_ShouldThrowException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test Vessel", "1234567", "Owner", null, _validCrew, null, _validVesselTypeId));
        }

        [Fact]
        public void Constructor_WithNullCrew_ShouldThrowException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test Vessel", "1234567", "Owner", _validCaptain, null, null, _validVesselTypeId));
        }

        [Fact]
        public void Constructor_WithEmptyCrew_ShouldThrowException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test Vessel", "1234567", "Owner", _validCaptain, new List<VesselPersonnel>(), null, _validVesselTypeId));
        }

        [Fact]
        public void Constructor_WithNullVesselTypeId_ShouldThrowException()
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test Vessel", "1234567", "Owner", _validCaptain, _validCrew, null, null));
        }

        #endregion

        #region IMO Validation Tests

        [Theory]
        [InlineData("1234567")] // Valid
        [InlineData("1111117")] // Valid
        public void ValidateIMONumber_WithValidIMO_ShouldNotThrow(string imoNumber)
        {
            // Act & Assert - Should not throw
            var vessel = new Vessel("Test", imoNumber, "Owner", _validCaptain, _validCrew, null, _validVesselTypeId);
            Assert.Equal(imoNumber, vessel.IMONumber);
        }

        [Theory]
        [InlineData("1234568")] // Invalid check digit
        [InlineData("9074728")] // Invalid check digit
        [InlineData("1111118")] // Invalid check digit
        public void ValidateIMONumber_WithInvalidCheckDigit_ShouldThrowException(string imoNumber)
        {
            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new Vessel("Test", imoNumber, "Owner", _validCaptain, _validCrew, null, _validVesselTypeId));
        }

        #endregion

        #region Change Methods Tests

        [Fact]
        public void ChangeVesselName_WithValidName_ShouldUpdateName()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newName = "New Vessel Name";

            // Act
            vessel.ChangeVesselName(newName);

            // Assert
            Assert.Equal(newName, vessel.VesselName);
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void ChangeVesselName_WithInvalidName_ShouldThrowException(string newName)
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => vessel.ChangeVesselName(newName));
        }

        [Fact]
        public void ChangeIMONumber_WithValidIMO_ShouldUpdateIMO()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newIMO = "9074729";

            // Act
            vessel.ChangeIMONumber(newIMO);

            // Assert
            Assert.Equal(newIMO, vessel.IMONumber);
        }

        [Fact]
        public void ChangeOwner_WithValidOwner_ShouldUpdateOwner()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newOwner = "New Owner Company";

            // Act
            vessel.ChangeOwner(newOwner);

            // Assert
            Assert.Equal(newOwner, vessel.Owner);
        }

        [Fact]
        public void ChangeCaptain_WithValidCaptain_ShouldUpdateCaptain()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newCaptain = new VesselPersonnel("New Captain", "Master");

            // Act
            vessel.ChangeCaptain(newCaptain);

            // Assert
            Assert.Equal(newCaptain, vessel.Captain);
        }

        [Fact]
        public void ChangeCrew_WithValidCrew_ShouldUpdateCrew()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newCrew = new List<VesselPersonnel>
            {
                new VesselPersonnel("New Engineer", "Chief Engineer"),
                new VesselPersonnel("New Officer", "First Officer"),
                new VesselPersonnel("New Sailor", "Able Seaman")
            };

            // Act
            vessel.ChangeCrew(newCrew);

            // Assert
            Assert.Equal(3, vessel.Crew.Count);
            Assert.Equal("New Engineer", vessel.Crew[0].Name);
        }

        [Fact]
        public void ChangeSafetyCrew_WithValidSafetyCrew_ShouldUpdateSafetyCrew()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newSafetyCrew = new List<VesselPersonnel>
            {
                new VesselPersonnel("Safety Officer", "Safety"),
                new VesselPersonnel("Medical Officer", "Medical")
            };

            // Act
            vessel.ChangeSafetyCrew(newSafetyCrew);

            // Assert
            Assert.Equal(2, vessel.SafetyCrew.Count);
            Assert.Equal("Safety Officer", vessel.SafetyCrew[0].Name);
        }

        [Fact]
        public void ChangeSafetyCrew_WithNull_ShouldSetEmptyList()
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act
            vessel.ChangeSafetyCrew(null);

            // Assert
            Assert.Empty(vessel.SafetyCrew);
        }

        [Fact]
        public void ChangeVesselType_WithValidVesselTypeId_ShouldUpdateVesselType()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newVesselTypeId = new VesselTypeId(Guid.NewGuid());

            // Act
            vessel.ChangeVesselType(newVesselTypeId);

            // Assert
            Assert.Equal(newVesselTypeId, vessel.VesselTypeId);
        }

        #endregion

        #region Crew Management Tests

        [Fact]
        public void AddCrewMember_WithValidMember_ShouldAddMember()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var newMember = new VesselPersonnel("New Crew Member", "Deck Hand");
            var initialCount = vessel.Crew.Count;

            // Act
            vessel.AddCrewMember(newMember);

            // Assert
            Assert.Equal(initialCount + 1, vessel.Crew.Count);
            Assert.Contains(newMember, vessel.Crew);
        }

        [Fact]
        public void AddCrewMember_WithNullMember_ShouldThrowException()
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act & Assert
            Assert.Throws<ArgumentException>(() => vessel.AddCrewMember(null));
        }

        [Fact]
        public void AddCrewMember_WithDuplicateName_ShouldThrowException()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var duplicateMember = new VesselPersonnel("John Doe", "Another Role"); // Same name as existing crew

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => vessel.AddCrewMember(duplicateMember));
        }

        [Fact]
        public void RemoveCrewMember_WithExistingMember_ShouldRemoveMember()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var memberToRemove = "John Doe";
            var initialCount = vessel.Crew.Count;

            // Act
            vessel.RemoveCrewMember(memberToRemove);

            // Assert
            Assert.Equal(initialCount - 1, vessel.Crew.Count);
            Assert.DoesNotContain(vessel.Crew, c => c.Name.Equals(memberToRemove, StringComparison.OrdinalIgnoreCase));
        }

        [Fact]
        public void RemoveCrewMember_WithNonExistingMember_ShouldThrowException()
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => vessel.RemoveCrewMember("Non Existing Member"));
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("   ")]
        public void RemoveCrewMember_WithInvalidName_ShouldThrowException(string memberName)
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act & Assert
            Assert.Throws<ArgumentException>(() => vessel.RemoveCrewMember(memberName));
        }

        #endregion

        #region Safety Crew Management Tests

        [Fact]
        public void AddSafetyCrewMember_WithValidMember_ShouldAddMember()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var safetyMember = new VesselPersonnel("Safety Officer", "Safety");

            // Act
            vessel.AddSafetyCrewMember(safetyMember);

            // Assert
            Assert.Single(vessel.SafetyCrew);
            Assert.Contains(safetyMember, vessel.SafetyCrew);
        }

        [Fact]
        public void AddSafetyCrewMember_WithNullMember_ShouldThrowException()
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act & Assert
            Assert.Throws<ArgumentException>(() => vessel.AddSafetyCrewMember(null));
        }

        [Fact]
        public void RemoveSafetyCrewMember_WithExistingMember_ShouldRemoveMember()
        {
            // Arrange
            var vessel = CreateValidVessel();
            var safetyMember = new VesselPersonnel("Safety Officer", "Safety");
            vessel.AddSafetyCrewMember(safetyMember);

            // Act
            vessel.RemoveSafetyCrewMember("Safety Officer");

            // Assert
            Assert.Empty(vessel.SafetyCrew);
        }

        #endregion

        #region Helper Methods

        private Vessel CreateValidVessel()
        {
            return new Vessel(
                "Test Vessel",
                "1234567",
                "Test Owner",
                _validCaptain,
                _validCrew,
                null,
                _validVesselTypeId
            );
        }

        #endregion

        #region ReadOnly Collections Tests

        [Fact]
        public void GetCrew_ShouldReturnReadOnlyCollection()
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act
            var crew = vessel.GetCrew();

            // Assert
            Assert.NotNull(crew);
            Assert.Equal(vessel.Crew.Count, crew.Count);
            Assert.IsAssignableFrom<IReadOnlyList<VesselPersonnel>>(crew);
        }

        [Fact]
        public void GetSafetyCrew_ShouldReturnReadOnlyCollection()
        {
            // Arrange
            var vessel = CreateValidVessel();

            // Act
            var safetyCrew = vessel.GetSafetyCrew();

            // Assert
            Assert.NotNull(safetyCrew);
            Assert.Equal(vessel.SafetyCrew.Count, safetyCrew.Count);
            Assert.IsAssignableFrom<IReadOnlyList<VesselPersonnel>>(safetyCrew);
        }

        #endregion
    }
}