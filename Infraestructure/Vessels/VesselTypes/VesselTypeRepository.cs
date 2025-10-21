using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Vessels.VesselTypes
{
    public class VesselTypeRepository : BaseRepository<VesselType, VesselTypeId>, IVesselTypeRepository
    {
        private readonly PortManagementDbContext _context;

        public VesselTypeRepository(PortManagementDbContext context) : base(context.VesselTypes)
        {
            _context = context;
        }

        // Override to include related Vessels and Docks when fetching a VesselType by Id
        public new async Task<VesselType> GetByIdAsync(VesselTypeId id)
        {
            return await _context.VesselTypes
                .Include(vt => vt.Vessels)
                .Include(vt => vt.Docks)
                .FirstOrDefaultAsync(vt => vt.Id == id);
        }

        public new async Task<List<VesselType>> GetAllAsync()
        {
            return await _context.VesselTypes
                .Include(vt => vt.Vessels)
                .Include(vt => vt.Docks)
                .ToListAsync();
        }

        public async Task<bool> ExistsWithNameAsync(string vesselTypeName)
        {
            if (string.IsNullOrWhiteSpace(vesselTypeName))
                return false;
                
            return await _context.VesselTypes.AnyAsync(vt => vt.VesselTypeName == vesselTypeName);
        }

        public async Task<VesselType> GetByNameAsync(string vesselTypeName)
        {
            if (string.IsNullOrWhiteSpace(vesselTypeName))
                return null;
                
            return await _context.VesselTypes
            .FirstOrDefaultAsync(vt => vt.VesselTypeName == vesselTypeName);
        }

        public async Task<bool> ExistsWithNameExceptIdAsync(string vesselTypeName, VesselTypeId excludeId)
        {
            if (string.IsNullOrWhiteSpace(vesselTypeName))
                return false;
                
            return await _context.VesselTypes.AnyAsync(vt => 
                vt.VesselTypeName == vesselTypeName && 
                !vt.Id.Equals(excludeId));
        }
    }
}