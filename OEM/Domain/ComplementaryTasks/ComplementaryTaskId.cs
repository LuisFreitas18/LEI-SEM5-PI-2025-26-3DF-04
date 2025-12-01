using OEM.Domain.Shared;

namespace OEM.Domain.ComplementaryTasks
{
    public class ComplementaryTaskId : EntityId
    {
        public ComplementaryTaskId(Guid value) : base(value)
        {
        }

        public static ComplementaryTaskId NewId()
        {
            return new ComplementaryTaskId(Guid.NewGuid());
        }
    }
}
