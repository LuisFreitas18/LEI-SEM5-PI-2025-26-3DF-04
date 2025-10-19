using System;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class CreatingVesselVisitDto
    {
        public string VisitId { get; set; }
        public DateTime ETA { get; set; }
        public DateTime ETD { get; set; }
        public VisitStatusEnum VisitStatus { get; set; }
        public string RejectionReason { get; set; }
        public CargoManifest CargoManifestLoading { get; set; }
        public CargoManifest CargoManifestUnloading { get; set; }

        public CreatingVesselVisitDto(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus,
                                    CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
                                    string rejectionReason = null)
        {
            this.VisitId = visitId;
            this.ETA = eta;
            this.ETD = etd;
            this.VisitStatus = visitStatus;
            this.CargoManifestLoading = cargoManifestLoading;
            this.CargoManifestUnloading = cargoManifestUnloading;
            this.RejectionReason = rejectionReason;
        }
    }
}