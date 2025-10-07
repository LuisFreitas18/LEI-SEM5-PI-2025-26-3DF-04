using System;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class CreatingVesselTypeDto
    {
        public string VesselTypeName { get; set; }
        public string VesselTypeDescription { get; set; }
        public double VesselCapacityTEU { get; set; }
        public OperationalConstraints OperationalConstraints { get; set; }

        public CreatingVesselTypeDto(string vesselTypeName, string vesselTypeDescription, double vesselCapacityTEU, OperationalConstraints operationalConstraints)
        {
            VesselTypeName = vesselTypeName;
            VesselTypeDescription = vesselTypeDescription;
            VesselCapacityTEU = vesselCapacityTEU;
            OperationalConstraints = operationalConstraints;
        }
    }
}