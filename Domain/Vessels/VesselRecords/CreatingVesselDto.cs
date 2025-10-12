using System;
using System.Collections.Generic;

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
        public Guid VesselTypeId { get; set; }

        public CreatingVesselDto()
        {
            Crew = new List<VesselPersonnel>();
            SafetyCrew = new List<VesselPersonnel>();
        }

        public CreatingVesselDto(string vesselName, string imoNumber, string owner, VesselPersonnel captain,
                                List<VesselPersonnel> crew, List<VesselPersonnel> safetyCrew, Guid vesselTypeId)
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