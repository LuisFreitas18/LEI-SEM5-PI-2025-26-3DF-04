using System;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public class ShippingAgentOrganization : Entity<ShippingAgentOrganizationId>, IAggregateRoot
    {
        // Value Object backing field for TaxNumber
        private ShippingAgentTaxNumber _taxNumber;

        public string LegalName { get; private set; }
        public string AlternativeName { get; private set; }
        public string Address { get; private set; }

        // Expose string for persistence/DTOs but back it with VO
        public string TaxNumber
        {
            get => _taxNumber?.Value;
            private set => _taxNumber = new ShippingAgentTaxNumber(value);
        }

        public List<ShippingAgentRepresentative> Representatives { get; private set; }

        public ShippingAgentOrganization()
        {
            // Ensure collection and Id are initialized for EF and new aggregates
            Representatives = new List<ShippingAgentRepresentative>();
            Id = new ShippingAgentOrganizationId(Guid.NewGuid());
        }

        public ShippingAgentOrganization(string legalName, string alternativeName, string address, string taxNumber, List<ShippingAgentRepresentative> representatives)
        {
            if (representatives == null || representatives.Count == 0)
                throw new ArgumentException("At least one representative is required.");

            // Initialize Id for new aggregate root
            Id = new ShippingAgentOrganizationId(Guid.NewGuid());

            LegalName = legalName;
            AlternativeName = alternativeName;
            Address = address;
            TaxNumber = taxNumber; // uses VO setter for validation
            Representatives = new List<ShippingAgentRepresentative>(representatives);
        }

        public void AddRepresentative(ShippingAgentRepresentative rep)
        {
            if (rep == null)
                throw new ArgumentException("Representative cannot be null");

            // Ensure rep is assigned to this org and not another
            rep.AssignToOrganization(this.Id);
            Representatives.Add(rep);
        }

        public void RemoveRepresentative(ShippingAgentRepresentative rep)
        {
            Representatives.Remove(rep);
        }

        // Simple Value Object for TaxNumber kept in the same file as requested
        private class ShippingAgentTaxNumber : IValueObject
        {
            public string Value { get; }

            public ShippingAgentTaxNumber(string value)
            {
                if (string.IsNullOrWhiteSpace(value))
                    throw new BusinessRuleValidationException("Tax number cannot be empty.");

                var trimmed = value.Trim();
                if (trimmed.Length > 50)
                    throw new BusinessRuleValidationException("Tax number is too long (max 50).");

                Value = trimmed;
            }

            public override string ToString() => Value;
        }
    }
}