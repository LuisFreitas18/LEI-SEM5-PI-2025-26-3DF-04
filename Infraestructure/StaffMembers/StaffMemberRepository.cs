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


        public new async Task<List<StaffMember>> GetAllAsync()
        {
            return await _context.StaffMembers
                .Include(s => s.Qualifications)
                .Include(s => s.VesselVisits)
                .ToListAsync();
        }

        public new async Task<StaffMember> GetByIdAsync(StaffId id)
        {
            return await _context.StaffMembers
                .Include(s => s.Qualifications)
                .Include(s => s.VesselVisits)
                .FirstOrDefaultAsync(s => s.Id == id);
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
                .Include(s => s.Qualifications)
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
                .Include(s => s.Qualifications)
                .Where(s => s.ShortName != null && s.ShortName.Value.ToLower().Contains(term))
                .ToListAsync();
        }

        public async Task<List<StaffMember>> SearchAsync(string id, string name, string status, string qualificationCode)
        {
            var query = _context.StaffMembers.Include(s => s.Qualifications).AsQueryable();

            // Filter by id (exact match)
            if (!string.IsNullOrWhiteSpace(id))
            {
                query = query.Where(s => s.Id.AsString() == id.Trim());
            }

            // Filter by name (partial match, case-insensitive)
            if (!string.IsNullOrWhiteSpace(name))
            {
                var nameLower = name.Trim().ToLower();
                query = query.Where(s => s.ShortName != null && s.ShortName.Value.ToLower().Contains(nameLower));
            }

            // Filter by status (case-insensitive)
            if (!string.IsNullOrWhiteSpace(status))
            {
                var statusLower = status.Trim().ToLower();
                query = query.Where(s => s.Status.ToString().ToLower() == statusLower);
            }

            // Filter by qualification code (staff must have this qualification)
            if (!string.IsNullOrWhiteSpace(qualificationCode))
            {
                var qualCodeUpper = qualificationCode.Trim().ToUpper();
                query = query.Where(s => s.Qualifications.Any(q => q.Code.ToUpper() == qualCodeUpper));
            }

            return await query.ToListAsync();
        }

        public async Task<List<StaffMember>> SearchByMultipleQualificationsAsync(string id, string name, string status, List<string> qualificationCodes, bool matchAll)
        {
            var query = _context.StaffMembers.Include(s => s.Qualifications).AsQueryable();

            // Filter by id (exact match)
            if (!string.IsNullOrWhiteSpace(id))
            {
                query = query.Where(s => s.Id.AsString() == id.Trim());
            }

            // Filter by name (partial match, case-insensitive)
            if (!string.IsNullOrWhiteSpace(name))
            {
                var nameLower = name.Trim().ToLower();
                query = query.Where(s => s.ShortName != null && s.ShortName.Value.ToLower().Contains(nameLower));
            }

            // Filter by status (case-insensitive)
            if (!string.IsNullOrWhiteSpace(status))
            {
                var statusLower = status.Trim().ToLower();
                query = query.Where(s => s.Status.ToString().ToLower() == statusLower);
            }

            // Filter by multiple qualifications
            if (qualificationCodes != null && qualificationCodes.Count > 0)
            {
                var qualCodesUpper = qualificationCodes.Select(c => c.Trim().ToUpper()).ToList();

                if (matchAll)
                {
                    // Staff must have ALL qualifications
                    foreach (var qualCode in qualCodesUpper)
                    {
                        query = query.Where(s => s.Qualifications.Any(q => q.Code.ToUpper() == qualCode));
                    }
                }
                else
                {
                    // Staff must have AT LEAST ONE qualification
                    query = query.Where(s => s.Qualifications.Any(q => qualCodesUpper.Contains(q.Code.ToUpper())));
                }
            }

            return await query.ToListAsync();
        }
    }
}
