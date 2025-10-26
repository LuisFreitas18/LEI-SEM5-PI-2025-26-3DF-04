using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.ShippingAgents.Representatives;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.ShippingAgents
{
    public class ShippingAgentOrganizationRepository : BaseRepository<ShippingAgentOrganization, ShippingAgentOrganizationId>, IShippingAgentOrganizationRepository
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

        // Ensure representatives are loaded for GetAll
        public new async Task<List<ShippingAgentOrganization>> GetAllAsync()
        {
            return await _orgs
                .Include(o => o.Representatives)
                .ToListAsync();
        }

        // Explicit method for service
        public async Task<List<ShippingAgentOrganization>> GetAllWithRepresentativesAsync()
        {
            return await _orgs
                .Include(o => o.Representatives)
                .ToListAsync();
        }

        // Ensure representatives are loaded for GetById
        public new async Task<ShippingAgentOrganization> GetByIdAsync(ShippingAgentOrganizationId id)
        {
            return await _orgs
                .Include(o => o.Representatives)
                .FirstOrDefaultAsync(o => o.Id == id);
        }

        // Explicit method for service
        public async Task<ShippingAgentOrganization> GetByIdWithRepresentativesAsync(ShippingAgentOrganizationId id)
        {
            return await _orgs
                .Include(o => o.Representatives)
                .FirstOrDefaultAsync(o => o.Id == id);
        }

        public async Task<IEnumerable<ShippingAgentOrganization>> SearchAsync(
            string legalName, string alternativeName, string taxNumber)
        {
            var query = _orgs
                .Include(o => o.Representatives)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(legalName))
                query = query.Where(o => o.LegalName.Contains(legalName));

            if (!string.IsNullOrWhiteSpace(alternativeName))
                query = query.Where(o => o.AlternativeName.Contains(alternativeName));

            if (!string.IsNullOrWhiteSpace(taxNumber))
                query = query.Where(o => o.TaxNumber == taxNumber);

            return await query.ToListAsync();
        }

        public async Task<ShippingAgentOrganization> GetByRepresentativeIdAsync(ShippingAgentRepresentativeId representativeId)
        {
            return await _orgs
                .Include(o => o.Representatives)
                .FirstOrDefaultAsync(o => o.Representatives.Any(r => r.Id == representativeId));
        }

        public async Task<List<ShippingAgentRepresentative>> GetRepresentativesByOrganizationIdAsync(ShippingAgentOrganizationId organizationId)
        {
            var organization = await _orgs
                .Include(o => o.Representatives)
                .FirstOrDefaultAsync(o => o.Id == organizationId);

            return organization?.Representatives.ToList() ?? new List<ShippingAgentRepresentative>();
        }
    }
}