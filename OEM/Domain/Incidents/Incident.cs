using OEM.Domain.Shared;
using OEM.Domain.VesselVisitExecutions;

namespace OEM.Domain.Incidents
{
    /// <summary>
    /// Entity representing an incident during vessel visit execution
    /// </summary>
    public class Incident : Entity<IncidentId>
    {
        // Reference to parent aggregate
        public VesselVisitExecutionId VesselVisitExecutionId { get; private set; }
        
        // Incident details
        public IncidentType Type { get; private set; }
        public IncidentSeverity Severity { get; private set; }
        public string Description { get; private set; }
        public DateTime OccurredAt { get; private set; }
        public TimeSpan Delay { get; private set; }
        
        // Resolution tracking
        public bool IsResolved { get; private set; }
        public DateTime? ResolvedAt { get; private set; }
        public string? Resolution { get; private set; }
        
        // Reported by (could be user ID from Auth0)
        public string ReportedBy { get; private set; }

        protected Incident()
        {
            // EF constructor
            VesselVisitExecutionId = null!;
            Description = string.Empty;
            ReportedBy = string.Empty;
        }

        public Incident(
            IncidentId id,
            VesselVisitExecutionId vesselVisitExecutionId,
            IncidentType type,
            IncidentSeverity severity,
            string description,
            DateTime occurredAt,
            TimeSpan delay,
            string reportedBy)
        {
            if (vesselVisitExecutionId == null)
                throw new ArgumentNullException(nameof(vesselVisitExecutionId));

            if (string.IsNullOrWhiteSpace(description))
                throw new ArgumentException("Description is required", nameof(description));

            if (string.IsNullOrWhiteSpace(reportedBy))
                throw new ArgumentException("Reporter is required", nameof(reportedBy));

            if (delay < TimeSpan.Zero)
                throw new ArgumentException("Delay cannot be negative", nameof(delay));

            Id = id;
            VesselVisitExecutionId = vesselVisitExecutionId;
            Type = type;
            Severity = severity;
            Description = description;
            OccurredAt = occurredAt;
            Delay = delay;
            ReportedBy = reportedBy;
            IsResolved = false;
        }

        // Business methods
        
        public void Resolve(string resolution)
        {
            if (IsResolved)
                throw new BusinessRuleValidationException("Incident is already resolved");

            if (string.IsNullOrWhiteSpace(resolution))
                throw new ArgumentException("Resolution is required", nameof(resolution));

            IsResolved = true;
            ResolvedAt = DateTime.UtcNow;
            Resolution = resolution;
        }

        public void UpdateDelay(TimeSpan newDelay)
        {
            if (newDelay < TimeSpan.Zero)
                throw new ArgumentException("Delay cannot be negative", nameof(newDelay));

            if (IsResolved)
                throw new BusinessRuleValidationException("Cannot update delay on resolved incident");

            Delay = newDelay;
        }
    }
}
