using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ShippingAgents.Representatives;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public interface IShippingAgentOrganizationRepository : IRepository<ShippingAgentOrganization, ShippingAgentOrganizationId>
    {
        Task<bool> ExistsWithTaxNumberAsync(string taxNumber);

        // Get organizations with Representatives eagerly loaded
        Task<List<ShippingAgentOrganization>> GetAllWithRepresentativesAsync();
        Task<ShippingAgentOrganization> GetByIdWithRepresentativesAsync(ShippingAgentOrganizationId id);

        // Add this method for searching organizations by optional filters
        Task<IEnumerable<ShippingAgentOrganization>> SearchAsync(
            string legalName,
            string alternativeName,
            string taxNumber);

        Task<ShippingAgentOrganization> GetByRepresentativeIdAsync(ShippingAgentRepresentativeId representativeId);
        Task<List<ShippingAgentRepresentative>> GetRepresentativesByOrganizationIdAsync(ShippingAgentOrganizationId organizationId);
    }
}