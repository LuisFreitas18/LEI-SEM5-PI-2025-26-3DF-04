using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Qualifications;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Qualifications
{
    public class QualificationRepository : BaseRepository<Qualification, QualificationCode>, IQualificationRepository
    {
        private readonly PortManagementDbContext _context;

        public QualificationRepository(PortManagementDbContext context) : base(context.Qualifications)
        {
            _context = context;
        }

        public async Task<bool> ExistsWithCodeAsync(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                return false;

            var normalizedCode = code.Trim().ToUpper();
            return await _context.Qualifications
                .AnyAsync(q => q.Code == normalizedCode);
        }

        public async Task<Qualification> GetByCodeAsync(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                return null;

            var normalizedCode = code.Trim().ToUpper();
            return await _context.Qualifications
                .FirstOrDefaultAsync(q => q.Code == normalizedCode);
        }

        public async Task<bool> ExistsWithCodeExceptIdAsync(string code, QualificationCode excludeId)
        {
            if (string.IsNullOrWhiteSpace(code))
                return false;

            var normalizedCode = code.Trim().ToUpper();
            return await _context.Qualifications
                .AnyAsync(q => q.Code == normalizedCode && q.Id != excludeId);
        }

        public async Task<List<Qualification>> SearchByCodeOrNameAsync(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return await GetAllAsync();

            var term = searchTerm.Trim().ToUpper();
            return await _context.Qualifications
                .Where(q => q.Code.Contains(term) || q.Name.Value.ToUpper().Contains(term))
                .ToListAsync();
        }

        public async Task<List<Qualification>> GetActiveQualificationsAsync()
        {
            // Como não tem IsActive, retorna todas
            return await GetAllAsync();
        }
    }
}