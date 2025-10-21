using System;
using System.Collections.Generic;
using PortManagement.Domain.Vessels.VesselTypes;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.Vessels.VesselRecords
{
    public class VesselDto
    {
        public Guid Id { get; set; }
        public string VesselName { get; set; }
        public string IMONumber { get; set; }
        public string Owner { get; set; }
        public VesselPersonnel Captain { get; set; }
        public List<VesselPersonnel> Crew { get; set; }
        public List<VesselPersonnel> SafetyCrew { get; set; } // Optional
        public VesselTypeId VesselTypeId { get; set; }

        public List<VesselVisit> VesselVisits { get; set; }

    }
}