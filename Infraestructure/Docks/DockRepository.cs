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
                .Include(d => d.VesselTypes)
                .Include(d => d.VesselVisits)
                .FirstOrDefaultAsync(d => d.Id == id);
        }

        public new async Task<List<Dock>> GetAllAsync()
        {
            return await _context.Docks
                .Include(d => d.StorageAreas)
                .Include(d => d.VesselTypes)
                .Include(d => d.VesselVisits)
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
    }
}
