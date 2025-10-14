/* using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.StorageAreas;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.StorageAreas
{
    public class StorageAreaRepository : BaseRepository<StorageArea, StorageAreaId>, IStorageAreaRepository
    {
        private readonly PortManagementDbContext _context;

        public StorageAreaRepository(PortManagementDbContext context) : base(context.StorageAreas)
        {
            _context = context;
        }

        // Override to include related Docks when fetching a StorageArea by Id
        public new async Task<StorageArea> GetByIdAsync(StorageAreaId id)
        {
            return await _context.StorageAreas
                .Include(sa => sa.Docks)
                .FirstOrDefaultAsync(sa => sa.Id == id);
        }

        public new async Task<List<StorageArea>> GetAllAsync()
        {
            return await _context.StorageAreas
                .Include(sa => sa.Docks)
                .ToListAsync();
        }

        public async Task<bool> ExistsWithAreaIdAsync(string areaId)
        {
            if (string.IsNullOrWhiteSpace(areaId))
                return false;

            return await _context.StorageAreas.AnyAsync(sa => sa.AreaId == areaId);
        }

        public async Task<StorageArea> GetByAreaIdAsync(string areaId)
        {
            if (string.IsNullOrWhiteSpace(areaId))
                return null;

            return await _context.StorageAreas
                .Include(sa => sa.Docks)
                .FirstOrDefaultAsync(sa => sa.AreaId == areaId);
        }

        public async Task<bool> ExistsWithAreaIdExceptIdAsync(string areaId, StorageAreaId excludeId)
        {
            if (string.IsNullOrWhiteSpace(areaId))
                return false;

            return await _context.StorageAreas.AnyAsync(sa =>
                sa.AreaId == areaId &&
                !sa.Id.Equals(excludeId));
        }
    }
} */