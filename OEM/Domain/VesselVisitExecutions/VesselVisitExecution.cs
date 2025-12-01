using OEM.Domain.Shared;
using OEM.Domain.Incidents;

namespace OEM.Domain.VesselVisitExecutions
{
    /// <summary>
    /// Aggregate root for vessel visit execution
    /// Tracks the actual execution of a planned vessel visit
    /// </summary>
    public class VesselVisitExecution : Entity<VesselVisitExecutionId>, IAggregateRoot
    {
        // References to MDR module (logical only, no FK)
        public string VesselVisitId { get; private set; }
        
        // Reference to OperationPlan
        public string OperationPlanId { get; private set; }
        
        // Actual timestamps
        public DateTime? ActualArrival { get; private set; }
        public DateTime? ActualDeparture { get; private set; }
        
        // Execution tracking
        public ExecutionStatus Status { get; private set; }
        
        // Collections
        private readonly List<ExecutedOperation> _operations;
        public IReadOnlyCollection<ExecutedOperation> Operations => _operations.AsReadOnly();

        private readonly List<Incident> _incidents;
        public IReadOnlyCollection<Incident> Incidents => _incidents.AsReadOnly();

        protected VesselVisitExecution()
        {
            // EF constructor
            VesselVisitId = string.Empty;
            OperationPlanId = string.Empty;
            _operations = new List<ExecutedOperation>();
            _incidents = new List<Incident>();
        }

        public VesselVisitExecution(
            VesselVisitExecutionId id,
            string vesselVisitId,
            string operationPlanId)
        {
            if (string.IsNullOrWhiteSpace(vesselVisitId))
                throw new ArgumentException("Vessel visit ID is required", nameof(vesselVisitId));
                
            if (string.IsNullOrWhiteSpace(operationPlanId))
                throw new ArgumentException("Operation plan ID is required", nameof(operationPlanId));

            Id = id;
            VesselVisitId = vesselVisitId;
            OperationPlanId = operationPlanId;
            Status = ExecutionStatus.Pending;
            _operations = new List<ExecutedOperation>();
            _incidents = new List<Incident>();
        }

        // Business methods
        
        public void StartExecution(DateTime arrivalTime)
        {
            if (Status != ExecutionStatus.Pending)
                throw new BusinessRuleValidationException("Can only start execution from Pending status");

            ActualArrival = arrivalTime;
            Status = ExecutionStatus.InProgress;
        }

        public void CompleteExecution(DateTime departureTime)
        {
            if (Status != ExecutionStatus.InProgress)
                throw new BusinessRuleValidationException("Can only complete execution from InProgress status");

            if (ActualArrival == null)
                throw new BusinessRuleValidationException("Cannot complete execution without arrival time");

            if (departureTime < ActualArrival)
                throw new BusinessRuleValidationException("Departure must be after arrival");

            ActualDeparture = departureTime;
            Status = ExecutionStatus.Completed;
        }

        public void MarkAsDelayed()
        {
            if (Status != ExecutionStatus.InProgress && Status != ExecutionStatus.Pending)
                throw new BusinessRuleValidationException("Can only mark as delayed from Pending or InProgress status");

            Status = ExecutionStatus.Delayed;
        }

        public void CancelExecution()
        {
            if (Status == ExecutionStatus.Completed)
                throw new BusinessRuleValidationException("Cannot cancel completed execution");

            Status = ExecutionStatus.Cancelled;
        }

        public void AddOperation(ExecutedOperation operation)
        {
            if (operation == null)
                throw new ArgumentNullException(nameof(operation));

            _operations.Add(operation);
        }

        public void ReportIncident(Incident incident)
        {
            if (incident == null)
                throw new ArgumentNullException(nameof(incident));

            _incidents.Add(incident);
            
            // Auto-mark as delayed if incident causes delay
            if (incident.Delay > TimeSpan.Zero && Status == ExecutionStatus.InProgress)
            {
                Status = ExecutionStatus.Delayed;
            }
        }

        public bool IsDelayed()
        {
            return Status == ExecutionStatus.Delayed || _incidents.Any(i => i.Delay > TimeSpan.Zero);
        }

        public TimeSpan GetTotalDelay()
        {
            return TimeSpan.FromMinutes(_incidents.Sum(i => i.Delay.TotalMinutes));
        }
    }
}
