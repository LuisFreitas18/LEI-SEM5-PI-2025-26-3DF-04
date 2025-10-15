using System;
using System.Collections.Generic;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public class ShippingAgentOrganizationDto
    {
        public Guid Id { get; set; }
        public string LegalName { get; set; }
        public string AlternativeName { get; set; }
        public string Address { get; set; }
        public string TaxNumber { get; set; }

        public List<ShippingAgentRepresentativeDto> Representatives { get; set; }
    }
}