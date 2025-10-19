using System;
using PortManagement.Domain.Vessels.VesselVisits.Cargo;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class VesselVisitDto
    {
        public Guid Id { get; set; }
        public string VisitId { get; set; }
        public DateTime ETA { get; set; }
        public DateTime ETD { get; set; }
        public VisitStatusEnum VisitStatus { get; set; }
        public string RejectionReason { get; set; }
        public CargoManifest CargoManifestLoading { get; set; }
        public CargoManifest CargoManifestUnloading { get; set; }
    }
}