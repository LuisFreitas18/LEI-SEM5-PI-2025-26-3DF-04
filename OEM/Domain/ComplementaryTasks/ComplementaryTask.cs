using OEM.Domain.Shared;
using OEM.Domain.VesselVisitExecutions;

namespace OEM.Domain.ComplementaryTasks
{
    /// <summary>
    /// Entity representing a complementary task during vessel visit execution
    /// Tasks that are not part of cargo operations but necessary for the visit
    /// </summary>
    public class ComplementaryTask : Entity<ComplementaryTaskId>
    {
        // Reference to parent aggregate
        public VesselVisitExecutionId VesselVisitExecutionId { get; private set; }
        
        // Task details
        public TaskCategory Category { get; private set; }
        public string Description { get; private set; }
        public TaskStatus Status { get; private set; }
        
        // Timing
        public DateTime? ScheduledStart { get; private set; }
        public DateTime? ActualStart { get; private set; }
        public DateTime? ActualEnd { get; private set; }
        
        // Assignment
        public string? AssignedTo { get; private set; } // Could be resource ID or staff member ID
        public string? Notes { get; private set; }
        
        // Created by (could be user ID from Auth0)
        public string CreatedBy { get; private set; }
        public DateTime CreatedAt { get; private set; }

        protected ComplementaryTask()
        {
            // EF constructor
            VesselVisitExecutionId = null!;
            Description = string.Empty;
            CreatedBy = string.Empty;
        }

        public ComplementaryTask(
            ComplementaryTaskId id,
            VesselVisitExecutionId vesselVisitExecutionId,
            TaskCategory category,
            string description,
            string createdBy,
            DateTime? scheduledStart = null,
            string? assignedTo = null)
        {
            if (vesselVisitExecutionId == null)
                throw new ArgumentNullException(nameof(vesselVisitExecutionId));

            if (string.IsNullOrWhiteSpace(description))
                throw new ArgumentException("Description is required", nameof(description));

            if (string.IsNullOrWhiteSpace(createdBy))
                throw new ArgumentException("Creator is required", nameof(createdBy));

            Id = id;
            VesselVisitExecutionId = vesselVisitExecutionId;
            Category = category;
            Description = description;
            CreatedBy = createdBy;
            CreatedAt = DateTime.UtcNow;
            Status = TaskStatus.Pending;
            ScheduledStart = scheduledStart;
            AssignedTo = assignedTo;
        }

        // Business methods
        
        public void Start()
        {
            if (Status != TaskStatus.Pending)
                throw new BusinessRuleValidationException("Can only start a pending task");

            ActualStart = DateTime.UtcNow;
            Status = TaskStatus.InProgress;
        }

        public void Complete(string? notes = null)
        {
            if (Status != TaskStatus.InProgress)
                throw new BusinessRuleValidationException("Can only complete a task in progress");

            ActualEnd = DateTime.UtcNow;
            Status = TaskStatus.Completed;
            
            if (!string.IsNullOrWhiteSpace(notes))
                Notes = notes;
        }

        public void Cancel()
        {
            if (Status == TaskStatus.Completed)
                throw new BusinessRuleValidationException("Cannot cancel completed task");

            Status = TaskStatus.Cancelled;
        }

        public void Assign(string assignedTo)
        {
            if (string.IsNullOrWhiteSpace(assignedTo))
                throw new ArgumentException("Assignment target is required", nameof(assignedTo));

            if (Status == TaskStatus.Completed || Status == TaskStatus.Cancelled)
                throw new BusinessRuleValidationException("Cannot assign completed or cancelled task");

            AssignedTo = assignedTo;
        }

        public void UpdateSchedule(DateTime scheduledStart)
        {
            if (Status != TaskStatus.Pending)
                throw new BusinessRuleValidationException("Can only reschedule pending tasks");

            ScheduledStart = scheduledStart;
        }

        public TimeSpan? GetActualDuration()
        {
            if (ActualStart == null || ActualEnd == null)
                return null;

            return ActualEnd.Value - ActualStart.Value;
        }

        public bool IsOverdue()
        {
            if (ScheduledStart == null || Status == TaskStatus.Completed || Status == TaskStatus.Cancelled)
                return false;

            return DateTime.UtcNow > ScheduledStart.Value && Status == TaskStatus.Pending;
        }
    }
}
