using System;
using System.Collections.Generic;
using PortManagement.Domain.Vessels.VesselTypes;

namespace PortManagement.Domain.Vessels.VesselRecords
{
    public class CreatingVesselDto
    {
        public string VesselName { get; set; }
        public string IMONumber { get; set; }
        public string Owner { get; set; }
        public VesselPersonnel Captain { get; set; }
        public List<VesselPersonnel> Crew { get; set; }
        public List<VesselPersonnel> SafetyCrew { get; set; } // Optional
        public VesselTypeId VesselTypeId { get; set; }

        public CreatingVesselDto(string vesselName, string imoNumber, string owner, VesselPersonnel captain,
                                List<VesselPersonnel> crew, List<VesselPersonnel> safetyCrew, VesselTypeId vesselTypeId)
        {
            this.VesselName = vesselName;
            this.IMONumber = imoNumber;
            this.Owner = owner;
            this.Captain = captain;
            this.Crew = new List<VesselPersonnel>(crew);

            // SafetyCrew is optional
            this.SafetyCrew = safetyCrew != null ? new List<VesselPersonnel>(safetyCrew) : new List<VesselPersonnel>();
            
            this.VesselTypeId = vesselTypeId;
        }
        
    }
}