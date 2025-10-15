using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Infrastructure.Shared;


namespace PortManagement.Infrastructure.ShippingAgents
{
    public class ShippingAgentOrganizationRepository : BaseRepository<ShippingAgentOrganization, ShippingAgentOrganizationId>, IShippingAgentOrganizationRepository
    {
        private readonly PortManagementDbContext _context;


        public ShippingAgentOrganizationRepository(PortManagementDbContext context) : base(context.Set<ShippingAgentOrganization>())
        {
            _context = context;
        }


        public async Task<bool> ExistsWithTaxNumberAsync(string taxNumber)
        {
            return await _context.Set<ShippingAgentOrganization>()
                .AnyAsync(o => o.TaxNumber == taxNumber);
        }
    }
}