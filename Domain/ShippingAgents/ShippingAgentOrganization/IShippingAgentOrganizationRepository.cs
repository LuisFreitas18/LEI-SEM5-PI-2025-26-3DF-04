using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public interface IShippingAgentOrganizationRepository 
        : IRepository<ShippingAgentOrganization, ShippingAgentOrganizationId>
    {
        Task<bool> ExistsWithTaxNumberAsync(string taxNumber);

        // Add this method for searching organizations by optional filters
        Task<IEnumerable<ShippingAgentOrganization>> SearchAsync(
            string legalName, 
            string alternativeName, 
            string taxNumber);
    }
}