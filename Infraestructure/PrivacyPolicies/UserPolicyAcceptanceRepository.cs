using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.PrivacyPolicies;
using PortManagement.Infrastructure.Shared;
using PortManagement.Infrastructure;

namespace PortManagement.Infraestructure.PrivacyPolicies
{
    public class UserPolicyAcceptanceRepository : BaseRepository<UserPolicyAcceptance, UserPolicyAcceptanceId>, IUserPolicyAcceptanceRepository
    {
        private readonly PortManagementDbContext _context;

        public UserPolicyAcceptanceRepository(PortManagementDbContext context) : base(context.UserPolicyAcceptances)
        {
            this._context = context;
        }

        public async Task<UserPolicyAcceptance> GetByUserAndPolicyAsync(string userId, PrivacyPolicyId policyId)
        {
            return await _context.UserPolicyAcceptances
                .Where(a => a.UserId == userId && a.PrivacyPolicyId == policyId)
                .FirstOrDefaultAsync();
        }

        public async Task<List<UserPolicyAcceptance>> GetByUserAsync(string userId)
        {
            return await _context.UserPolicyAcceptances
                .Include(a => a.PrivacyPolicy)
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.AcceptedAt)
                .ToListAsync();
        }

        public async Task<bool> HasUserAcceptedPolicyAsync(string userId, PrivacyPolicyId policyId)
        {
            return await _context.UserPolicyAcceptances
                .AnyAsync(a => a.UserId == userId && a.PrivacyPolicyId == policyId);
        }
    }
}
