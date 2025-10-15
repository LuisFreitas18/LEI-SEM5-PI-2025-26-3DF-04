using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.StaffMembers;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.StaffMembers
{
    public class StaffMemberRepository : BaseRepository<StaffMember, StaffId>, IStaffMemberRepository
    {
        private readonly PortManagementDbContext _context;

        public StaffMemberRepository(PortManagementDbContext context) : base(context.StaffMembers)
        {
            _context = context;
        }

        public async Task<bool> ExistsWithEmailAsync(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return false;

            var normalized = email.Trim().ToLower();
            return await _context.StaffMembers.AnyAsync(s => s.Email != null && s.Email.Value.ToLower() == normalized);
        }

        public async Task<StaffMember> GetByEmailAsync(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return null;

            var normalized = email.Trim().ToLower();
            return await _context.StaffMembers
                .FirstOrDefaultAsync(s => s.Email != null && s.Email.Value.ToLower() == normalized);
        }

        public async Task<bool> ExistsWithEmailExceptIdAsync(string email, StaffId excludeId)
        {
            if (string.IsNullOrWhiteSpace(email))
                return false;

            var normalized = email.Trim().ToLower();
            return await _context.StaffMembers
                .AnyAsync(s => s.Email != null && s.Email.Value.ToLower() == normalized && s.Id != excludeId);
        }

        public async Task<List<StaffMember>> SearchByShortNameAsync(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return await GetAllAsync();

            var term = searchTerm.Trim().ToLower();
            return await _context.StaffMembers
                .Where(s => s.ShortName != null && s.ShortName.Value.ToLower().Contains(term))
                .ToListAsync();
        }
    }
}
