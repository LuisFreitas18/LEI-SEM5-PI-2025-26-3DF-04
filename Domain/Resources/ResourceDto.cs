using System.Collections.Generic;

namespace PortManagement.Domain.Resources
{
    public class ResourceDto
    {
        public string Id { get; set; }
        public string Code { get; set; }
        public string Description { get; set; }
        public string TypeName { get; set; }
        public bool IsMovable { get; set; }
        
        // Capacity fields
        public double? CraneContainersPerHour { get; set; }
        public double? TruckContainersPerTrip { get; set; }
        public double? TruckAverageSpeedPerHour { get; set; }
        
        public ResourceStatus Status { get; set; }
        public int SetupTimeSeconds { get; set; }
        public string FormattedSetupTime { get; set; }
        public List<string> RequiredQualifications { get; set; }

        // Singular field: Resource can have 0 or 1 assigned dock (only for static resources)
        public string AssignedDockId { get; set; }
        public List<string> VesselVisitIds { get; set; }
        
        public string AssignedDockDisplay { get; set; }
        

        public ResourceDto()
        {
            RequiredQualifications = new List<string>();
            AssignedDockId = null;
            VesselVisitIds = new List<string>();
            
        }
    }
}