using System;
using System.Collections.Generic;
using OEM.Domain.Shared;

namespace OEM.Domain.OperationPlans
{
    /// <summary>
    /// Operation Plan - Stores scheduling results from Planning & Scheduling component
    /// Represents the PLANNED cargo operations for a vessel visit
    /// </summary>
    public class OperationPlan : Entity<OperationPlanId>, IAggregateRoot
    {
        // Reference to Vessel Visit in MDR (no direct FK, only logical reference)
        public string VesselVisitId { get; private set; }
        
        public string VesselName { get; private set; }
        public DateTime PlannedArrival { get; private set; }
        public DateTime PlannedDeparture { get; private set; }
        public string AssignedDockId { get; private set; }
        
        private readonly List<PlannedOperation> _operations;
        public IReadOnlyList<PlannedOperation> Operations => _operations.AsReadOnly();
        
        public OperationPlanStatus Status { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public DateTime? UpdatedAt { get; private set; }
        
        // Metadata for US 4.1.5
        public string CreatedBy { get; private set; } // Author/User who created the plan
        public string SchedulingAlgorithm { get; private set; } // Algorithm used (optimal, eat, edt, spt, etc.)
        public DateTime? GenerationDate { get; private set; } // When plan was generated/regenerated

        protected OperationPlan()
        {
            _operations = new List<PlannedOperation>();
        }

        public OperationPlan(
            string vesselVisitId,
            string vesselName,
            DateTime plannedArrival,
            DateTime plannedDeparture,
            string assignedDockId,
            string createdBy = null,
            string schedulingAlgorithm = null)
        {
            if (string.IsNullOrWhiteSpace(vesselVisitId))
                throw new BusinessRuleValidationException("Vessel Visit ID is required.");
            
            if (string.IsNullOrWhiteSpace(vesselName))
                throw new BusinessRuleValidationException("Vessel name is required.");
            
            if (plannedDeparture <= plannedArrival)
                throw new BusinessRuleValidationException("Planned departure must be after planned arrival.");

            this.Id = OperationPlanId.NewId();
            this.VesselVisitId = vesselVisitId;
            this.VesselName = vesselName;
            this.PlannedArrival = plannedArrival;
            this.PlannedDeparture = plannedDeparture;
            this.AssignedDockId = assignedDockId;
            this.Status = OperationPlanStatus.Draft;
            this.CreatedAt = DateTime.UtcNow;
            this.CreatedBy = createdBy;
            this.SchedulingAlgorithm = schedulingAlgorithm;
            this.GenerationDate = DateTime.UtcNow;
            
            _operations = new List<PlannedOperation>();
        }

        public void AddOperation(PlannedOperation operation)
        {
            if (operation == null)
                throw new BusinessRuleValidationException("Operation cannot be null.");
            
            _operations.Add(operation);
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void RemoveOperation(PlannedOperation operation)
        {
            _operations.Remove(operation);
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void Approve()
        {
            if (Status == OperationPlanStatus.Approved)
                throw new BusinessRuleValidationException("Operation plan is already approved.");
            
            if (_operations.Count == 0)
                throw new BusinessRuleValidationException("Cannot approve plan without operations.");
            
            this.Status = OperationPlanStatus.Approved;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void Cancel()
        {
            this.Status = OperationPlanStatus.Cancelled;
            this.UpdatedAt = DateTime.UtcNow;
        }
    }
}
