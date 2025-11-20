using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Docks;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Docks
{
    public class DockRepository : BaseRepository<Dock, DockId>, IDockRepository
    {
        private readonly PortManagementDbContext _context;

        public DockRepository(PortManagementDbContext context) : base(context.Docks)
        {
            _context = context;
        }

        public new async Task<Dock> GetByIdAsync(DockId id)
        {
            return await _context.Docks
                .Include(d => d.StorageAreas)
                .Include(d => d.FixedResources)
                .Include(d => d.VesselTypes)

                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.Vessel)
                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.StaffMembers)
                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.Resources)
                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.ShippingAgentRepresentative)

                .FirstOrDefaultAsync(d => d.Id == id);
        }

        public new async Task<List<Dock>> GetAllAsync()
        {
            return await _context.Docks
                .Include(d => d.StorageAreas)
                .Include(d => d.FixedResources)
                .Include(d => d.VesselTypes)

                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.Vessel)
                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.StaffMembers)
                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.Resources)
                .Include(d => d.VesselVisits)
                .ThenInclude(vv => vv.ShippingAgentRepresentative)

                .ToListAsync();
        }

        public async Task<bool> ExistsWithDockNameAsync(string dockName)
        {
            if (string.IsNullOrWhiteSpace(dockName))
                return false;

            return await _context.Docks.AnyAsync(d => d.DockName == dockName);
        }

        public async Task<Dock> GetByDockNameAsync(string dockName)
        {
            if (string.IsNullOrWhiteSpace(dockName))
                return null;

            return await _context.Docks
                .Include(d => d.StorageAreas)
                .Include(d => d.VesselTypes)

                .Include(d => d.VesselVisits)

                .FirstOrDefaultAsync(d => d.DockName == dockName);
        }

        public async Task<bool> ExistsWithDockNameExceptIdAsync(string dockName, DockId excludeId)
        {
            if (string.IsNullOrWhiteSpace(dockName))
                return false;

            return await _context.Docks.AnyAsync(d =>
                d.DockName == dockName &&
                !d.Id.Equals(excludeId));
        }
        public async Task<bool> IsDockLinkedToStorageAreaAsync(string dockName, string storageAreaId)
        {
            if (string.IsNullOrWhiteSpace(dockName) || string.IsNullOrWhiteSpace(storageAreaId))
                return false;

            
            var dock = await _context.Docks
                .AsNoTracking()
                .Include(d => d.StorageAreas)
                .FirstOrDefaultAsync(d => d.DockName == dockName);

            
            if (dock?.StorageAreas == null || dock.StorageAreas.Count == 0)
                return false;

            
            var normalizedAreaId = storageAreaId.Trim();
            
            foreach (var storageArea in dock.StorageAreas)
            {
                if (storageArea.AreaId != null && 
                    string.Equals(storageArea.AreaId.Trim(), normalizedAreaId, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }

            return false;
        }
    }
}
