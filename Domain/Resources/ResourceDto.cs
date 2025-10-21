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

        public List<string> AssignedDockIds { get; set; }
        public List<string> VesselVisitIds { get; set; }
        
        public string AssignedDocksDisplay { get; set; }
        

        public ResourceDto()
        {
            RequiredQualifications = new List<string>();
            AssignedDockIds = new List<string>();
            VesselVisitIds = new List<string>();
            
        }
    }
}