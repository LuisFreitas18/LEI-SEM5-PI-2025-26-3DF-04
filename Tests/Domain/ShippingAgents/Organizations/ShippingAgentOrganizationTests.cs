using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.Shared;

namespace Tests.Domain.ShippingAgents.Organizations
{
    public class ShippingAgentOrganizationTests
    {
        private ShippingAgentRepresentative CreateRep(string name = "Rep Name", string email = "rep@mail.com", string phone = "900000000")
        {
            return new ShippingAgentRepresentative(
                new RepresentativeName(name),
                new CredentialReference("CID-1", "PT", email, phone)
            );
        }

        [Fact]
        public void Constructor_WithAtLeastOneRepresentative_ShouldCreateOrganization()
        {
            // Arrange
            var reps = new List<ShippingAgentRepresentative> { CreateRep() };

            // Act
            var org = new ShippingAgentOrganization(
                "Legal Name",
                "Alternative Name",
                "Some Address",
                "TAX-001",
                reps);

            // Assert
            Assert.NotNull(org);
            Assert.NotNull(org.Id);
            Assert.Equal("Legal Name", org.LegalName);
            Assert.Equal("Alternative Name", org.AlternativeName);
            Assert.Equal("Some Address", org.Address);
            Assert.Equal("TAX-001", org.TaxNumber);
            Assert.Single(org.Representatives);
        }

        [Fact]
        public void Constructor_WithoutRepresentatives_ShouldThrow()
        {
            // Arrange
            var reps = new List<ShippingAgentRepresentative>();

            // Act & Assert
            var ex = Assert.Throws<ArgumentException>(() => new ShippingAgentOrganization(
                "Legal Name",
                "Alternative Name",
                "Some Address",
                "TAX-001",
                reps));

            Assert.Equal("At least one representative is required.", ex.Message);
        }

        [Fact]
        public void Constructor_WithEmptyTaxNumber_ShouldThrow()
        {
            // Arrange
            var reps = new List<ShippingAgentRepresentative> { CreateRep() };

            // Act & Assert
            var ex = Assert.Throws<BusinessRuleValidationException>(() => new ShippingAgentOrganization(
                "Legal Name",
                "Alternative Name",
                "Some Address",
                " ",
                reps));

            Assert.Equal("Tax number cannot be empty.", ex.Message);
        }

        [Fact]
        public void AddRepresentative_ShouldAssignOrganizationIdAndAddToList()
        {
            // Arrange: organization with one rep
            var reps = new List<ShippingAgentRepresentative> { CreateRep("Existing", "exist@mail.com", "900") };
            var org = new ShippingAgentOrganization("Org", "Alt", "Addr", "TAX-100", reps);

            // Act: add another representative via domain method
            var newRep = CreateRep("New Rep", "new@mail.com", "901");
            org.AddRepresentative(newRep);

            // Assert
            Assert.Equal(2, org.Representatives.Count);
            Assert.Contains(org.Representatives, r => r.Credential.Email == "new@mail.com");
            // Organization assignment is enforced in AddRepresentative
            Assert.Equal(org.Id, newRep.OrganizationId);
        }

        [Fact]
        public void AddRepresentative_WithNull_ShouldThrow()
        {
            var org = new ShippingAgentOrganization(
                "Org",
                "Alt",
                "Addr",
                "TAX-100",
                new List<ShippingAgentRepresentative> { CreateRep() }
            );

            var ex = Assert.Throws<ArgumentException>(() => org.AddRepresentative(null));
            Assert.Equal("Representative cannot be null", ex.Message);
        }
    }
}

