using System.Collections.Generic;

namespace PortManagement.Domain.Resources
{
    public class CreatingResourceDto
    {
        public string Code { get; set; }
        public string Description { get; set; }
        public bool IsMovable { get; set; }
        public MovableResourceType? MovableType { get; set; }
        public StaticResourceType? StaticType { get; set; }
        
        // Capacity fields baseados no domain model
        public double? CraneContainersPerHour { get; set; }
        public double? TruckContainersPerTrip { get; set; }
        public double? TruckAverageSpeedPerHour { get; set; }
        
        public int SetupTimeSeconds { get; set; }

        // Singular field: Resource can have 0 or 1 assigned dock (only for static resources like STS cranes)
        public string AssignedDockId { get; set; }
        
        // Lista de qualifications necessárias (pode estar vazia)
        public List<string> RequiredQualificationCodes { get; set; }

        public CreatingResourceDto() 
        {
            RequiredQualificationCodes = new List<string>();
            AssignedDockId = null;
        }
    }
}
