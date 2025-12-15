using System;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.ComplementaryTasks
{
    public class ComplementaryTask : Entity<ComplementaryTaskId>, IAggregateRoot
    {
        // Core properties
        public string TaskId { get; private set; }  // Unique generated ID
        public TaskCategory Category { get; private set; }
        public string ResponsibleTeam { get; private set; }
        public DateTime StartTime { get; private set; }
        public DateTime? EndTime { get; private set; }
        public ComplementaryTaskStatus Status { get; private set; }
        
        // Flag to indicate if this task suspends cargo operations
        public bool SuspendsCargoOperations { get; private set; }
        
        // Reference to the VesselVisit (VVE) on which the task is being performed
        public VesselVisit VesselVisit { get; private set; }
        public VesselVisitId VesselVisitId { get; private set; }
        
        // Audit fields
        public DateTime CreatedAt { get; private set; }
        public DateTime? UpdatedAt { get; private set; }
        
        // Soft delete support
        public bool IsDeleted { get; private set; }
        public DateTime? DeletedAt { get; private set; }

        // EF Core constructor
        protected ComplementaryTask()
        {
            CreatedAt = DateTime.UtcNow;
            IsDeleted = false;
        }

        // Business constructor
        public ComplementaryTask(
            string taskId,
            TaskCategory category,
            string responsibleTeam,
            DateTime startTime,
            bool suspendsCargoOperations,
            VesselVisitId vesselVisitId,
            DateTime? endTime = null)
        {
            if (string.IsNullOrWhiteSpace(taskId))
                throw new ArgumentException("Task ID is required", nameof(taskId));

            if (category == null)
                throw new ArgumentNullException(nameof(category));

            category.Validate();

            if (string.IsNullOrWhiteSpace(responsibleTeam))
                throw new ArgumentException("Responsible team is required", nameof(responsibleTeam));

            if (vesselVisitId == null)
                throw new ArgumentNullException(nameof(vesselVisitId));

            if (endTime.HasValue && endTime.Value <= startTime)
                throw new ArgumentException("End time must be after start time");

            this.Id = new ComplementaryTaskId(Guid.NewGuid());
            this.TaskId = taskId;
            this.Category = category;
            this.ResponsibleTeam = responsibleTeam;
            this.StartTime = startTime;
            this.EndTime = endTime;
            this.SuspendsCargoOperations = suspendsCargoOperations;
            this.VesselVisitId = vesselVisitId;
            
            // Determine initial status
            this.Status = endTime.HasValue ? ComplementaryTaskStatus.Completed : ComplementaryTaskStatus.Ongoing;
            
            this.CreatedAt = DateTime.UtcNow;
            this.IsDeleted = false;
        }

        // Business methods
        public void UpdateCategory(TaskCategory category)
        {
            if (category == null)
                throw new ArgumentNullException(nameof(category));

            category.Validate();
            this.Category = category;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateResponsibleTeam(string responsibleTeam)
        {
            if (string.IsNullOrWhiteSpace(responsibleTeam))
                throw new ArgumentException("Responsible team is required", nameof(responsibleTeam));

            this.ResponsibleTeam = responsibleTeam;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateStartTime(DateTime startTime)
        {
            if (this.EndTime.HasValue && startTime >= this.EndTime.Value)
                throw new ArgumentException("Start time must be before end time");

            this.StartTime = startTime;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateEndTime(DateTime? endTime)
        {
            if (endTime.HasValue && endTime.Value <= this.StartTime)
                throw new ArgumentException("End time must be after start time");

            this.EndTime = endTime;
            
            // Update status based on end time
            if (endTime.HasValue && this.Status == ComplementaryTaskStatus.Ongoing)
            {
                this.Status = ComplementaryTaskStatus.Completed;
            }
            
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateSuspendsCargoOperations(bool suspendsCargoOperations)
        {
            this.SuspendsCargoOperations = suspendsCargoOperations;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void CompleteTask(DateTime endTime)
        {
            if (endTime <= this.StartTime)
                throw new ArgumentException("End time must be after start time");

            if (this.Status == ComplementaryTaskStatus.Completed)
                throw new InvalidOperationException("Task is already completed");

            if (this.Status == ComplementaryTaskStatus.Cancelled)
                throw new InvalidOperationException("Cannot complete a cancelled task");

            this.EndTime = endTime;
            this.Status = ComplementaryTaskStatus.Completed;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void CancelTask()
        {
            if (this.Status == ComplementaryTaskStatus.Completed)
                throw new InvalidOperationException("Cannot cancel a completed task");

            if (this.Status == ComplementaryTaskStatus.Cancelled)
                throw new InvalidOperationException("Task is already cancelled");

            this.Status = ComplementaryTaskStatus.Cancelled;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void AssignVesselVisit(VesselVisit vesselVisit)
        {
            if (vesselVisit == null)
                throw new ArgumentNullException(nameof(vesselVisit));

            this.VesselVisit = vesselVisit;
            this.VesselVisitId = vesselVisit.Id;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void MarkAsDeleted()
        {
            this.IsDeleted = true;
            this.DeletedAt = DateTime.UtcNow;
        }

        public void Restore()
        {
            this.IsDeleted = false;
            this.DeletedAt = null;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public bool IsOngoing()
        {
            return this.Status == ComplementaryTaskStatus.Ongoing;
        }

        public bool IsImpactingOperations()
        {
            return this.IsOngoing() && this.SuspendsCargoOperations;
        }
    }
}
