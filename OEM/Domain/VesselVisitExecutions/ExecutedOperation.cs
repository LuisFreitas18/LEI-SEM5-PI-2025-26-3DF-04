namespace OEM.Domain.VesselVisitExecutions
{
    /// <summary>
    /// Value object representing an executed cargo operation
    /// </summary>
    public class ExecutedOperation
    {
        public string OperationType { get; private set; }
        public int ContainerCount { get; private set; }
        public DateTime ActualStart { get; private set; }
        public DateTime ActualEnd { get; private set; }
        public string? AssignedResourceId { get; private set; }
        public string? Notes { get; private set; }

        private ExecutedOperation()
        {
            // EF constructor
            OperationType = string.Empty;
        }

        public ExecutedOperation(
            string operationType,
            int containerCount,
            DateTime actualStart,
            DateTime actualEnd,
            string? assignedResourceId = null,
            string? notes = null)
        {
            if (string.IsNullOrWhiteSpace(operationType))
                throw new ArgumentException("Operation type is required", nameof(operationType));

            if (containerCount <= 0)
                throw new ArgumentException("Container count must be positive", nameof(containerCount));

            if (actualEnd < actualStart)
                throw new ArgumentException("End time must be after start time");

            OperationType = operationType;
            ContainerCount = containerCount;
            ActualStart = actualStart;
            ActualEnd = actualEnd;
            AssignedResourceId = assignedResourceId;
            Notes = notes;
        }

        public TimeSpan GetDuration()
        {
            return ActualEnd - ActualStart;
        }
    }
}
