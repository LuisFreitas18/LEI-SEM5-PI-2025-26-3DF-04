using System;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.ComplementaryTasks
{
    public class ComplementaryTaskDto
    {
        public Guid Id { get; set; }
        public string TaskId { get; set; }
        public TaskCategory Category { get; set; }
        public string ResponsibleTeam { get; set; }
        public DateTime StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public ComplementaryTaskStatus Status { get; set; }
        public bool SuspendsCargoOperations { get; set; }
        
        // VesselVisit information
        public Guid VesselVisitId { get; set; }
        public VesselVisit VesselVisit { get; set; }
        
        // Audit fields
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        
        // Soft delete
        public bool IsDeleted { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}
