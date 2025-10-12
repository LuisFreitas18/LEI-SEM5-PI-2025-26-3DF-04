using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselRecords
{
    public interface IVesselRepository : IRepository<Vessel, VesselId>
    {
        Task<bool> ExistsWithIMONumberAsync(string imoNumber);
        Task<Vessel> GetByIMONumberAsync(string imoNumber);
        Task<bool> ExistsWithIMONumberExceptIdAsync(string imoNumber, VesselId excludeId);
    }
}