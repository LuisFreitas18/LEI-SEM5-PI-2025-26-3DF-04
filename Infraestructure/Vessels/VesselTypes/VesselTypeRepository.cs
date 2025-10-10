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
                
            return await _context.VesselTypes.FirstOrDefaultAsync(vt => vt.VesselTypeName == vesselTypeName);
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