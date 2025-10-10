using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public interface IVesselTypeRepository : IRepository<VesselType, VesselTypeId>
    {
        Task<bool> ExistsWithNameAsync(string vesselTypeName);
        Task<VesselType> GetByNameAsync(string vesselTypeName);
        Task<bool> ExistsWithNameExceptIdAsync(string vesselTypeName, VesselTypeId excludeId);
    }
}