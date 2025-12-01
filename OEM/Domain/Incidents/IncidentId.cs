using OEM.Domain.Shared;

namespace OEM.Domain.Incidents
{
    public class IncidentId : EntityId
    {
        public IncidentId(Guid value) : base(value)
        {
        }

        public static IncidentId NewId()
        {
            return new IncidentId(Guid.NewGuid());
        }
    }
}
