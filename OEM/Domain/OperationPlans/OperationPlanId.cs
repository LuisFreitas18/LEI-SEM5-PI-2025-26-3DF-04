using System;
using OEM.Domain.Shared;

namespace OEM.Domain.OperationPlans
{
    /// <summary>
    /// Operation Plan ID - Strongly typed identifier
    /// </summary>
    public class OperationPlanId : EntityId
    {
        public OperationPlanId(Guid value) : base(value)
        {
        }

        public OperationPlanId(string value) : base(value)
        {
        }

        public static OperationPlanId NewId()
        {
            return new OperationPlanId(Guid.NewGuid());
        }
    }
}
