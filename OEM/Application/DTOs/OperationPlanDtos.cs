using System;

namespace OEM.Application.DTOs
{
    public class OperationPlanDto
    {
        public string Id { get; set; }
        public string VesselVisitId { get; set; }
        public string VesselName { get; set; }
        public DateTime PlannedArrival { get; set; }
        public DateTime PlannedDeparture { get; set; }
        public string AssignedDockId { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string CreatedBy { get; set; }
        public string SchedulingAlgorithm { get; set; }
        public DateTime? GenerationDate { get; set; }
    }

    public class CreateOperationPlanDto
    {
        public string VesselVisitId { get; set; }
        public string VesselName { get; set; }
        public DateTime PlannedArrival { get; set; }
        public DateTime PlannedDeparture { get; set; }
        public string AssignedDockId { get; set; }
        public string CreatedBy { get; set; }
        public string SchedulingAlgorithm { get; set; }
    }

    public class VesselVisitWithoutPlanDto
    {
        public string Id { get; set; }
        public string VisitId { get; set; }
        public string VesselName { get; set; }
        public DateTime ETA { get; set; }
        public DateTime ETD { get; set; }
        public string Status { get; set; }
        public string DockId { get; set; }
    }

    public class RegeneratePlansRequest
    {
        public DateTime Date { get; set; }
        public string Algorithm { get; set; } // optimal, eat, edt, spt, mst, spt_improved, custom
        public string CreatedBy { get; set; }
    }

    public class RegeneratePlansResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public int PlansCreated { get; set; }
        public int PlansOverwritten { get; set; }
    }
}
