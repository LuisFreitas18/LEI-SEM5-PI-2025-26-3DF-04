using OEM.Domain.Shared;

namespace OEM.Domain.VesselVisitExecutions
{
    public class VesselVisitExecutionId : EntityId
    {
        public VesselVisitExecutionId(Guid value) : base(value)
        {
        }

        public static VesselVisitExecutionId NewId()
        {
            return new VesselVisitExecutionId(Guid.NewGuid());
        }
    }
}
