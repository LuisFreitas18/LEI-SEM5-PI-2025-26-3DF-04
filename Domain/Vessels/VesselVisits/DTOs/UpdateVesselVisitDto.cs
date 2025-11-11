using System;
using System.Collections.Generic;
using PortManagement.Domain.Vessels.VesselRecords;
using PortManagement.Domain.Docks;
using PortManagement.Domain.StaffMembers;
using PortManagement.Domain.Resources;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;
using PortManagement.Domain.ShippingAgents.Representatives;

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

        public VesselId VesselId { get; set; }
        public DockId DockId { get; set; }

        public List<StaffMember> StaffMembers { get; set; }
        public List<Resource> Resources { get; set; }

        public ShippingAgentRepresentativeId ShippingAgentRepresentativeId { get; set; }

        public UpdateVesselVisitDto(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus,
                                    string rejectionReason, List<DecisionLog> decisionLogs,
                                    CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
                                    VesselId vesselId, DockId dockId,
                                    List<StaffMember> staffMembers, List<Resource> resources,
                                    ShippingAgentRepresentativeId shippingAgentRepresentativeId)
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