using System;
using System.Collections.Generic;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;

namespace PortManagement.Domain.Vessels.VesselTypes
{
    public class VesselTypeDto
    {
        public Guid Id { get; set; }
        public string VesselTypeName { get; set; }
        public string VesselTypeDescription { get; set; }
        public double VesselCapacityTEU { get; set; }
        public OperationalConstraints OperationalConstraints { get; set; }

        public List<Vessel> Vessels { get; set; } 
        public List<Dock> Docks { get; set; } 
    }
}