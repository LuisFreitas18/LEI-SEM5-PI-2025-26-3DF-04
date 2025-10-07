using System;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class VesselTypeDto
    {
        public Guid Id { get; set; }
        public string VesselTypeName { get; set; }
        public string VesselTypeDescription { get; set; }
        public double VesselCapacityTEU { get; set; }
        public OperationalConstraints OperationalConstraints { get; set; }
    }
}