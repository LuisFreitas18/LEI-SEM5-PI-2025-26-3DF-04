using System;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ShippingAgents.Representatives;

public class ShippingAgentRepresentative : Entity<ShippingAgentRepresentativeId>
{
    public RepresentativeName Name { get; private set; }
    public CredentialReference Credential { get; private set; }
    private ShippingAgentRepresentative() { }

    public ShippingAgentRepresentative(RepresentativeName name, CredentialReference credential)
    {
        Id = new ShippingAgentRepresentativeId(Guid.NewGuid());
        Name = name ?? throw new ArgumentNullException(nameof(name));
        Credential = credential ?? throw new ArgumentNullException(nameof(credential));
    }

    public void UpdateName(RepresentativeName name)
    {
        Name = name ?? throw new ArgumentNullException(nameof(name));
    }

    public void UpdateCredential(CredentialReference credential)
    {
        Credential = credential ?? throw new ArgumentNullException(nameof(credential));
    }

    // ✅ Add this method here
    public void UpdateDetails(RepresentativeName name, string citizenId, string nationality, string email, string phoneNumber)
    {
        UpdateName(name);
        UpdateCredential(new CredentialReference(citizenId, nationality, email, phoneNumber));
    }
}