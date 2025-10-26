using System;
using System.Collections.Generic;
using Xunit;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.Shared;

namespace Tests.Domain.ShippingAgents.Representatives
{
    public class ShippingAgentRepresentativeTests
    {
        [Fact]
        public void Constructor_WithValidData_ShouldCreateRepresentative()
        {
            var rep = new ShippingAgentRepresentative(
                new RepresentativeName("Alice"),
                new CredentialReference("CID-1","PT","alice@mail.com","911111111")
            );

            Assert.NotNull(rep);
            Assert.NotNull(rep.Id);
            Assert.Equal("Alice", rep.Name.Value);
            Assert.True(rep.Active);
            Assert.Equal("CID-1", rep.Credential.CitizenId);
        }

        [Fact]
        public void AssignToOrganization_ShouldSetOrganizationId()
        {
            var orgId = new ShippingAgentOrganizationId(Guid.NewGuid());
            var rep = new ShippingAgentRepresentative(
                new RepresentativeName("Bob"),
                new CredentialReference("CID-2","PT","bob@mail.com","922222222")
            );

            rep.AssignToOrganization(orgId);

            Assert.Equal(orgId, rep.OrganizationId);
        }

        [Fact]
        public void AssignToOrganization_TwiceWithDifferentOrg_ShouldThrow()
        {
            var orgId1 = new ShippingAgentOrganizationId(Guid.NewGuid());
            var orgId2 = new ShippingAgentOrganizationId(Guid.NewGuid());
            var rep = new ShippingAgentRepresentative(
                new RepresentativeName("Carol"),
                new CredentialReference("CID-3","PT","carol@mail.com","933333333")
            );

            rep.AssignToOrganization(orgId1);

            var ex = Assert.Throws<BusinessRuleValidationException>(() => rep.AssignToOrganization(orgId2));
            Assert.Equal("Representative is already assigned to another organization.", ex.Message);
        }

        [Fact]
        public void UpdateDetails_ShouldChangeAllFields()
        {
            var rep = new ShippingAgentRepresentative(
                new RepresentativeName("Dan"),
                new CredentialReference("CID-4","PT","dan@mail.com","944444444")
            );

            rep.UpdateDetails(new RepresentativeName("Dan Updated"), "CID-4-NEW", "ES", "dan.updated@mail.com", "955555555");

            Assert.Equal("Dan Updated", rep.Name.Value);
            Assert.Equal("CID-4-NEW", rep.Credential.CitizenId);
            Assert.Equal("ES", rep.Credential.Nationality);
            Assert.Equal("dan.updated@mail.com", rep.Credential.Email);
            Assert.Equal("955555555", rep.Credential.PhoneNumber);
        }

        [Fact]
        public void Deactivate_ShouldSetActiveFalse()
        {
            var rep = new ShippingAgentRepresentative(
                new RepresentativeName("Eva"),
                new CredentialReference("CID-5","PT","eva@mail.com","966666666")
            );

            rep.Deactivate();

            Assert.False(rep.Active);
        }
    }
}

