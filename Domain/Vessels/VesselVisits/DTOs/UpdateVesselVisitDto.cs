using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class UpdateVesselVisitDto
    {
        public string VisitId { get; set; }
        public DateTime ETA { get; set; }
        public DateTime ETD { get; set; }
        public VisitStatusEnum VisitStatus { get; set; }
        public string RejectionReason { get; set; }
        public List<DecisionLog> DecisionLogs { get; set; }
        public CargoManifest CargoManifestLoading { get; set; }
        public CargoManifest CargoManifestUnloading { get; set; }

        public Guid VesselId { get; set; }
        public Guid? DockId { get; set; }

        [JsonProperty("staffMemberIds")]
        public List<Guid> StaffMembers { get; set; }
        
        [JsonProperty("resourceIds")]
        public List<Guid> Resources { get; set; }

        public Guid ShippingAgentRepresentativeId { get; set; }

        public UpdateVesselVisitDto(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus,
                                    string rejectionReason, List<DecisionLog> decisionLogs,
                                    CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
                                    Guid vesselId, Guid? dockId,
                                    List<Guid> staffMembers, List<Guid> resources,
                                    Guid shippingAgentRepresentativeId)
        {
            this.VisitId = visitId;
            this.ETA = eta;
            this.ETD = etd;
            this.VisitStatus = visitStatus;
            this.RejectionReason = rejectionReason;
            this.DecisionLogs = decisionLogs;
            this.CargoManifestLoading = cargoManifestLoading;
            this.CargoManifestUnloading = cargoManifestUnloading;
            
            this.VesselId = vesselId;
            this.DockId = dockId;
            this.StaffMembers = staffMembers;
            this.Resources = resources;
            this.ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
        }
    }
}