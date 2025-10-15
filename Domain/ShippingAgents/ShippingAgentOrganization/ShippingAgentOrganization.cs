using System;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public class ShippingAgentOrganization : Entity<ShippingAgentOrganizationId>, IAggregateRoot
    {
        public string LegalName { get; private set; }
        public string AlternativeName { get; private set; }
        public string Address { get; private set; }
        public string TaxNumber { get; private set; }

        public List<ShippingAgentRepresentative> Representatives { get; private set; }

        public ShippingAgentOrganization()
        {
            Representatives = new List<ShippingAgentRepresentative>();
        }

        public ShippingAgentOrganization(string legalName, string alternativeName, string address, string taxNumber, List<ShippingAgentRepresentative> representatives)
        {
            if (representatives == null || representatives.Count == 0)
                throw new ArgumentException("At least one representative is required.");

            LegalName = legalName;
            AlternativeName = alternativeName;
            Address = address;
            TaxNumber = taxNumber;
            Representatives = new List<ShippingAgentRepresentative>(representatives);
        }

        public void AddRepresentative(ShippingAgentRepresentative rep)
        {
            if (rep == null)
                throw new ArgumentException("Representative cannot be null");

            Representatives.Add(rep);
        }

        public void RemoveRepresentative(ShippingAgentRepresentative rep)
        {
            Representatives.Remove(rep);
        }
    }
}