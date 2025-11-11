using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public interface IVesselVisitRepository : IRepository<VesselVisit, VesselVisitId>
    {
        Task<bool> ExistsWithVisitIdAsync(string visitId);
        Task<VesselVisit> GetByVisitIdAsync(string visitId);
        Task<bool> ExistsWithVisitIdExceptIdAsync(string visitId, VesselVisitId excludeId);

        // Soft Delete
        Task<List<VesselVisit>> GetAllIncludingDeletedAsync();
        Task<VesselVisit> GetByIdIncludingDeletedAsync(VesselVisitId id);
    }
}