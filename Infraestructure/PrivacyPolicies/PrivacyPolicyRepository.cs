using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Infrastructure.Shared;
using PortManagement.Infrastructure;

namespace PortManagement.Infraestructure.PrivacyPolicies
{
    public class PrivacyPolicyRepository : BaseRepository<PrivacyPolicy, PrivacyPolicyId>, IPrivacyPolicyRepository
    {
        private readonly PortManagementDbContext _context;

        public PrivacyPolicyRepository(PortManagementDbContext context) : base(context.PrivacyPolicies)
        {
            this._context = context;
        }

        public async Task<PrivacyPolicy> GetActiveAsync()
        {
            return await _context.PrivacyPolicies
                .Where(p => p.IsActive)
                .OrderByDescending(p => p.CreatedAt)
                .FirstOrDefaultAsync();
        }

        public async Task<List<PrivacyPolicy>> GetHistoryAsync()
        {
            return await _context.PrivacyPolicies
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<PrivacyPolicy> GetByVersionAsync(string version)
        {
            return await _context.PrivacyPolicies
                .Where(p => p.Version == version)
                .FirstOrDefaultAsync();
        }

        public async Task<PrivacyPolicy> UpdateAsync(PrivacyPolicy policy)
        {
            _context.PrivacyPolicies.Update(policy);
            await _context.SaveChangesAsync();
            return policy;
        }
    }
}
