using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Users;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Users
{
    public class UserRepository : BaseRepository<User, UserId>, IUserRepository
    {
        private readonly PortManagementDbContext _context;

        public UserRepository(PortManagementDbContext context) : base(context.Users)
        {
            _context = context;
        }

        public new async Task<List<User>> GetAllAsync()
        {
            return await _context.Users
                .OrderBy(u => u.Name)
                .ToListAsync();
        }

        public async Task<User> GetByExternalUserIdAsync(string externalUserId)
        {
            if (string.IsNullOrWhiteSpace(externalUserId))
                return null;

            var normalized = externalUserId.Trim();
            return await _context.Users.FirstOrDefaultAsync(u => u.ExternalUserId == normalized);
        }

        public async Task<User> GetByEmailAsync(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return null;

            var normalized = email.Trim().ToLower();
            return await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == normalized);
        }

        public async Task<bool> ExistsWithEmailAsync(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return false;

            var normalized = email.Trim().ToLower();
            return await _context.Users.AnyAsync(u => u.Email.ToLower() == normalized);
        }

        public async Task<User> GetByActivationTokenAsync(string token)
        {
            if (string.IsNullOrWhiteSpace(token))
                return null;

            var normalized = token.Trim();
            return await _context.Users.FirstOrDefaultAsync(u => u.ActivationToken == normalized);
        }
    }
}
