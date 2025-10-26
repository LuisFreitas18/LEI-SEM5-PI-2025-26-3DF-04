using System;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.Vessels.VesselVisits;

public class ShippingAgentRepresentative : Entity<ShippingAgentRepresentativeId>
{
    public RepresentativeName Name { get; private set; }
    public CredentialReference Credential { get; private set; }

    // Each representative belongs to exactly one organization
    public ShippingAgentOrganizationId OrganizationId { get; private set; }

    // Inverse navigation: one representative -> many vessel visits
    public List<VesselVisit> VesselVisits { get; private set; } = new List<VesselVisit>();

    public bool Active { get; private set; } = true;

    private ShippingAgentRepresentative() { }

    public ShippingAgentRepresentative(RepresentativeName name, CredentialReference credential)
    {
        Id = new ShippingAgentRepresentativeId(Guid.NewGuid());
        Name = name ?? throw new ArgumentNullException(nameof(name));
        Credential = credential ?? throw new ArgumentNullException(nameof(credential));
        VesselVisits = new List<VesselVisit>();
        Active = true;
    }

    public void AssignToOrganization(ShippingAgentOrganizationId organizationId)
    {
        if (organizationId == null) throw new ArgumentNullException(nameof(organizationId));

        // Prevent being assigned to multiple different organizations
        if (OrganizationId != null && OrganizationId != organizationId)
            throw new BusinessRuleValidationException("Representative is already assigned to another organization.");

        OrganizationId = organizationId;
    }

    public void UpdateName(RepresentativeName name)
    {
        Name = name ?? throw new ArgumentNullException(nameof(name));
    }

    public void UpdateCredential(CredentialReference credential)
    {
        Credential = credential ?? throw new ArgumentNullException(nameof(credential));
    }

    public void UpdateDetails(RepresentativeName name, string citizenId, string nationality, string email, string phoneNumber)
    {
        UpdateName(name);
        UpdateCredential(new CredentialReference(citizenId, nationality, email, phoneNumber));
    }

    public void Deactivate()
    {
        Active = false;
    }

    public void Reactivate()
    {
        Active = true;
    }
}