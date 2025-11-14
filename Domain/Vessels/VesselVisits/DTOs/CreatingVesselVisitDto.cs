using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class CreatingVesselVisitDto
    {
        public string VisitId { get; set; }
        public DateTime ETA { get; set; }
        public DateTime ETD { get; set; }
        public CargoManifest CargoManifestLoading { get; set; }
        public CargoManifest CargoManifestUnloading { get; set; }

        public Guid VesselId { get; set; }

        [JsonProperty("staffMemberIds")]
        public List<Guid> StaffMembers { get; set; }
        
        [JsonProperty("resourceIds")]
        public List<Guid> Resources { get; set; }

        public string ShippingAgentRepresentativeId { get; set; }

        public CreatingVesselVisitDto(string visitId, DateTime eta, DateTime etd,
                                    CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
                                    Guid vesselId, List<Guid> staffMembers, List<Guid> resources, string shippingAgentRepresentativeId)
        {
            this.VisitId = visitId;
            this.ETA = eta;
            this.ETD = etd;
            this.CargoManifestLoading = cargoManifestLoading;
            this.CargoManifestUnloading = cargoManifestUnloading;
            
            this.VesselId = vesselId;
            this.StaffMembers = staffMembers;
            this.Resources = resources;
            this.ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
        }
    }
}