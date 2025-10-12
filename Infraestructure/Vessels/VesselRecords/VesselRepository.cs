using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Vessels.VesselRecords
{
    public class VesselRepository : BaseRepository<Vessel, VesselId>, IVesselRepository
    {
        private readonly PortManagementDbContext _context;

        public VesselRepository(PortManagementDbContext context) : base(context.Vessels)
        {
            _context = context;
        }

        // Override to include related VesselType when fetching a Vessel by Id
        public new async Task<Vessel> GetByIdAsync(VesselId id)
        {
            return await _context.Vessels
                .Include(v => v.VesselType) 
                .FirstOrDefaultAsync(v => v.Id == id);
        }

        public new async Task<List<Vessel>> GetAllAsync()
        {
            return await _context.Vessels
                .Include(v => v.VesselType)
                .ToListAsync();
        }

        public async Task<bool> ExistsWithIMONumberAsync(string imoNumber)
        {
            if (string.IsNullOrWhiteSpace(imoNumber))
                return false;

            return await _context.Vessels
                .AnyAsync(v => v.IMONumber == imoNumber.Trim());
        }

        public async Task<Vessel> GetByIMONumberAsync(string imoNumber)
        {
            if (string.IsNullOrWhiteSpace(imoNumber))
                return null;

            return await _context.Vessels
                .Include(v => v.VesselType)
                .FirstOrDefaultAsync(v => v.IMONumber == imoNumber.Trim());
        }

        public async Task<bool> ExistsWithIMONumberExceptIdAsync(string imoNumber, VesselId excludeId)
        {
            if (string.IsNullOrWhiteSpace(imoNumber))
                return false;

            return await _context.Vessels
                .AnyAsync(v => v.IMONumber == imoNumber.Trim() && v.Id != excludeId);
        }
    }
}