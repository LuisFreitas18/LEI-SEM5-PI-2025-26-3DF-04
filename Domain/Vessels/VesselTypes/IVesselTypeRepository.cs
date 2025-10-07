using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public interface IVesselTypeRepository : IRepository<VesselType, VesselTypeId>
    {
        
    }
}