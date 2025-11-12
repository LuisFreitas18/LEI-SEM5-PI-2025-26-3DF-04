using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Qualifications;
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

        public new async Task<List<Resource>> GetAllAsync()
        {
            try
            {
                Console.WriteLine("🔍 ResourceRepository.GetAllAsync() called");
                var resources = await _context.Resources
                    .Include(r => r.AssignedDock)
                    .ToListAsync();
                
                // Deserialize qualifications from shadow property
                LoadQualifications(resources);
                
                Console.WriteLine($"✅ Loaded {resources.Count} resources");
                return resources;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ ERROR in GetAllAsync: {ex.Message}");
                Console.WriteLine($"   Stack: {ex.StackTrace}");
                throw;
            }
        }

        private void LoadQualifications(List<Resource> resources)
        {
            foreach (var resource in resources)
            {
                var entry = _context.Entry(resource);
                var codesString = entry.Property<string>("_requiredQualificationsCodes").CurrentValue;
                
                if (!string.IsNullOrWhiteSpace(codesString))
                {
                    var codes = codesString.Split(',', StringSplitOptions.RemoveEmptyEntries);
                    foreach (var code in codes)
                    {
                        resource.AddQualificationRequirement(new QualificationCode(code.Trim()));
                    }
                    Console.WriteLine($"📖 Loaded {codes.Length} qualifications for resource {resource.Code.Value}");
                }
            }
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
            var resource = await _context.Resources
                .Include(r => r.AssignedDock)
                .FirstOrDefaultAsync(r => r.Code.Value == normalizedCode);
            
            if (resource != null)
            {
                LoadQualifications(new List<Resource> { resource });
            }
            
            return resource;
        }

        // Ensure qualifications are persisted into the shadow property before saving
        public void PersistQualifications(Resource resource)
        {
            if (resource == null) return;

            var entry = _context.Entry(resource);
            var codes = resource.RequiredQualifications?.Select(q => q.AsString()).ToList() ?? new List<string>();
            var codesString = string.Join(',', codes);
            entry.Property<string>("_requiredQualificationsCodes").CurrentValue = codesString;
            Console.WriteLine($"💾 Persisted {codes.Count} qualifications for resource {resource.Code?.AsString()}");
        }

        // Hide base AddAsync to set shadow property after attaching
        public new async Task<Resource> AddAsync(Resource obj)
        {
            var ret = await base.AddAsync(obj);
            // Now persist qualifications into the shadow property
            PersistQualifications(ret);
            return ret;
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
            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.Code.Value.Contains(term) || 
                           r.Description.Value.ToUpper().Contains(term))
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }

        public async Task<List<Resource>> GetActiveResourcesAsync()
        {
            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.Status == ResourceStatus.Active)
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }

        public async Task<List<Resource>> GetResourcesByStatusAsync(ResourceStatus status)
        {
            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.Status == status)
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }

        public async Task<List<Resource>> GetResourcesByTypeAsync(bool isMovable)
        {
            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.Type.IsMovable == isMovable)
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }

        public async Task<List<Resource>> GetResourcesRequiringQualificationAsync(string qualificationCode)
        {
            if (string.IsNullOrWhiteSpace(qualificationCode))
                return new List<Resource>();

            var normalizedCode = qualificationCode.Trim().ToUpper();
            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.RequiredQualifications.Any(q => q.AsString() == normalizedCode))
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }


        public async Task<List<Resource>> GetResourcesAssignedToDockAsync(string dockId)
        {
            if (string.IsNullOrWhiteSpace(dockId))
                return new List<Resource>();

            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.AssignedDock != null && r.AssignedDock.Id.AsString() == dockId)
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }

        public async Task<List<Resource>> GetUnassignedResourcesAsync()
        {
            var resources = await _context.Resources
                .Include(r => r.AssignedDock)
                .Where(r => r.AssignedDock == null)
                .ToListAsync();
            
            LoadQualifications(resources);
            return resources;
        }
    }
}