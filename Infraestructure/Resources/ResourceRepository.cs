using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Resources;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Resources
{
    public class ResourceRepository : BaseRepository<Resource, ResourceId>, IResourceRepository
    {
        private readonly PortManagementDbContext _context;

        public ResourceRepository(PortManagementDbContext context) : base(context.Resources)
        {
            _context = context;
        }

        public async Task<bool> ExistsWithCodeAsync(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                return false;

            var normalizedCode = code.Trim().ToUpper();
            return await _context.Resources
                .AnyAsync(r => r.Code.Value == normalizedCode);
        }

        public async Task<Resource> GetByCodeAsync(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                return null;

            var normalizedCode = code.Trim().ToUpper();
            return await _context.Resources
                .FirstOrDefaultAsync(r => r.Code.Value == normalizedCode);
        }

        public async Task<bool> ExistsWithCodeExceptIdAsync(string code, ResourceId excludeId)
        {
            if (string.IsNullOrWhiteSpace(code))
                return false;

            var normalizedCode = code.Trim().ToUpper();
            return await _context.Resources
                .AnyAsync(r => r.Code.Value == normalizedCode && r.Id != excludeId);
        }

        public async Task<List<Resource>> SearchByCodeOrDescriptionAsync(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return await GetAllAsync();

            var term = searchTerm.Trim().ToUpper();
            return await _context.Resources
                .Where(r => r.Code.Value.Contains(term) || 
                           r.Description.Value.ToUpper().Contains(term))
                .ToListAsync();
        }

        public async Task<List<Resource>> GetActiveResourcesAsync()
        {
            return await _context.Resources
                .Where(r => r.Status == ResourceStatus.Active)
                .ToListAsync();
        }

        public async Task<List<Resource>> GetResourcesByStatusAsync(ResourceStatus status)
        {
            return await _context.Resources
                .Where(r => r.Status == status)
                .ToListAsync();
        }

        public async Task<List<Resource>> GetResourcesByTypeAsync(bool isMovable)
        {
            return await _context.Resources
                .Where(r => r.Type.IsMovable == isMovable)
                .ToListAsync();
        }

        public async Task<List<Resource>> GetResourcesRequiringQualificationAsync(string qualificationCode)
        {
            if (string.IsNullOrWhiteSpace(qualificationCode))
                return new List<Resource>();

            var normalizedCode = qualificationCode.Trim().ToUpper();
            return await _context.Resources
                .Where(r => r.RequiredQualifications.Any(q => q.AsString() == normalizedCode))
                .ToListAsync();
        }


        public async Task<List<Resource>> GetResourcesAssignedToDockAsync(string dockId)
        {
            if (string.IsNullOrWhiteSpace(dockId))
                return new List<Resource>();

            return await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.AssignedDock != null && r.AssignedDock.Id.AsString() == dockId)
                .ToListAsync();
        }

        public async Task<List<Resource>> GetUnassignedResourcesAsync()
        {
            return await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.AssignedDock == null)
                .ToListAsync();
        }
    }
}