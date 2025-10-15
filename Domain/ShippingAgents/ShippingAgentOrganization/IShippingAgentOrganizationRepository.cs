using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations
{
    public interface IShippingAgentOrganizationRepository : IRepository<ShippingAgentOrganization, ShippingAgentOrganizationId>
    {
        Task<bool> ExistsWithTaxNumberAsync(string taxNumber);
    }
}