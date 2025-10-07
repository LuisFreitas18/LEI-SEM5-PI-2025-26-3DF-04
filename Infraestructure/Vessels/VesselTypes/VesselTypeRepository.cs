using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.Vessels.VesselTypes
{
    public class VesselTypeRepository : BaseRepository<VesselType, VesselTypeId>, IVesselTypeRepository
    {
        public VesselTypeRepository(PortManagementDbContext context) : base(context.VesselTypes)
        {
        }
    }
}