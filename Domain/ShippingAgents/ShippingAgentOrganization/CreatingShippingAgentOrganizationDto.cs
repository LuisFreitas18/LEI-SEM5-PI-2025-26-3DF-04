using System.Collections.Generic;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public class CreatingShippingAgentOrganizationDto
    {
        public string LegalName { get; set; }
        public string AlternativeName { get; set; }
        public string Address { get; set; }
        public string TaxNumber { get; set; }

        // Must include at least one representative
        public List<CreatingShippingAgentRepresentativeDto> Representatives { get; set; }

        public CreatingShippingAgentOrganizationDto()
        {
            Representatives = new List<CreatingShippingAgentRepresentativeDto>();
        }
    }
}