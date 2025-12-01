using System;

namespace OEM.Domain.OperationPlans
{
    /// <summary>
    /// Planned Operation - A single cargo operation within an Operation Plan
    /// </summary>
    public class PlannedOperation
    {
        public string OperationId { get; private set; }
        public string OperationType { get; private set; } // "Load" or "Unload"
        public int ContainerCount { get; private set; }
        public DateTime PlannedStart { get; private set; }
        public DateTime PlannedEnd { get; private set; }
        public string AssignedResourceId { get; private set; } // Reference to Resource in MDR

        protected PlannedOperation()
        {
        }

        public PlannedOperation(
            string operationType,
            int containerCount,
            DateTime plannedStart,
            DateTime plannedEnd,
            string assignedResourceId = null)
        {
            if (string.IsNullOrWhiteSpace(operationType))
                throw new OEM.Domain.Shared.BusinessRuleValidationException("Operation type is required.");
            
            if (containerCount <= 0)
                throw new OEM.Domain.Shared.BusinessRuleValidationException("Container count must be positive.");
            
            if (plannedEnd <= plannedStart)
                throw new OEM.Domain.Shared.BusinessRuleValidationException("Planned end must be after planned start.");

            this.OperationId = Guid.NewGuid().ToString();
            this.OperationType = operationType;
            this.ContainerCount = containerCount;
            this.PlannedStart = plannedStart;
            this.PlannedEnd = plannedEnd;
            this.AssignedResourceId = assignedResourceId;
        }
    }
}
