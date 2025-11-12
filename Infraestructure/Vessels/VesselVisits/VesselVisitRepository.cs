using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.Vessels.VesselVisits;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Vessels.VesselVisits
{
    public class VesselVisitRepository : BaseRepository<VesselVisit, VesselVisitId>, IVesselVisitRepository
    {
        private readonly PortManagementDbContext _context;

        public VesselVisitRepository(PortManagementDbContext context) : base(context.VesselVisits)
        {
            _context = context;
        }

        public new async Task<VesselVisit> GetByIdAsync(VesselVisitId id)
        {
            return await _context.VesselVisits
                .Include(vv => vv.Vessel)
                    .ThenInclude(v => v.VesselType)
                .Include(vv => vv.Dock)
                .Include(vv => vv.ShippingAgentRepresentative)
                .Include(vv => vv.StaffMembers)
                .Include(vv => vv.Resources)
                .FirstOrDefaultAsync(vv => vv.Id == id && !vv.IsDeleted);
        }

        public new async Task<List<VesselVisit>> GetAllAsync()
        {
            return await _context.VesselVisits
                .Include(vv => vv.Vessel)
                    .ThenInclude(v => v.VesselType)
                .Include(vv => vv.Dock)
                .Include(vv => vv.ShippingAgentRepresentative)
                .Include(vv => vv.StaffMembers)
                .Include(vv => vv.Resources)
                .Where(vv => !vv.IsDeleted)
                .ToListAsync();
        }

        public async Task<bool> ExistsWithVisitIdAsync(string visitId)
        {
            if (string.IsNullOrWhiteSpace(visitId))
                return false;

            return await _context.VesselVisits.AnyAsync(vv => vv.VisitId == visitId);
        }

        public async Task<VesselVisit> GetByVisitIdAsync(string visitId)
        {
            if (string.IsNullOrWhiteSpace(visitId))
                return null;

            return await _context.VesselVisits
                .FirstOrDefaultAsync(vv => vv.VisitId == visitId);
        }

        public async Task<bool> ExistsWithVisitIdExceptIdAsync(string visitId, VesselVisitId excludeId)
        {
            if (string.IsNullOrWhiteSpace(visitId))
                return false;

            return await _context.VesselVisits.AnyAsync(vv =>
                vv.VisitId == visitId &&
                !vv.Id.Equals(excludeId));
        }

        // Soft Delete
        public async Task<List<VesselVisit>> GetAllIncludingDeletedAsync()
        {
            return await _context.VesselVisits
                .Include(vv => vv.Vessel)
                    .ThenInclude(v => v.VesselType)
                .Include(vv => vv.Dock)
                .Include(vv => vv.ShippingAgentRepresentative)
                .Include(vv => vv.StaffMembers)
                .Include(vv => vv.Resources)
                .IgnoreQueryFilters()
                .ToListAsync();
        }
        
        public async Task<VesselVisit> GetByIdIncludingDeletedAsync(VesselVisitId id)
        {
            return await _context.VesselVisits
                .Include(vv => vv.Vessel)
                    .ThenInclude(v => v.VesselType)
                .Include(vv => vv.Dock)
                .Include(vv => vv.ShippingAgentRepresentative)
                .Include(vv => vv.StaffMembers)
                .Include(vv => vv.Resources)
                .IgnoreQueryFilters()
                .FirstOrDefaultAsync(v => v.Id == id);
        }
    }
}