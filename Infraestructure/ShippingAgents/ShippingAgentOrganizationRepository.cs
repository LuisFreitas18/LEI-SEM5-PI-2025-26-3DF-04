using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.ShippingAgents
{
    public class ShippingAgentOrganizationRepository 
        : BaseRepository<ShippingAgentOrganization, ShippingAgentOrganizationId>, 
            IShippingAgentOrganizationRepository
    {
        private readonly DbSet<ShippingAgentOrganization> _orgs;

        public ShippingAgentOrganizationRepository(PortManagementDbContext context) 
            : base(context.ShippingAgentOrganizations)
        {
            _orgs = context.ShippingAgentOrganizations;
        }

        public async Task<bool> ExistsWithTaxNumberAsync(string taxNumber)
        {
            return await _orgs.AnyAsync(o => o.TaxNumber == taxNumber);
        }

        public async Task<IEnumerable<ShippingAgentOrganization>> SearchAsync(
            string legalName, string alternativeName, string taxNumber)
        {
            var query = _orgs.AsQueryable();

            if (!string.IsNullOrWhiteSpace(legalName))
                query = query.Where(o => o.LegalName.Contains(legalName));

            if (!string.IsNullOrWhiteSpace(alternativeName))
                query = query.Where(o => o.AlternativeName.Contains(alternativeName));

            if (!string.IsNullOrWhiteSpace(taxNumber))
                query = query.Where(o => o.TaxNumber == taxNumber);

            return await query.ToListAsync();
        }
    }
}