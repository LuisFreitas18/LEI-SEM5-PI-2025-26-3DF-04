using System;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class ApproveVesselVisitDto
    {
        public Guid VesselVisitId { get; set; }
        public Guid DockId { get; set; }
        public string OfficerId { get; set; }

        public ApproveVesselVisitDto(Guid vesselVisitId, Guid dockId, string officerId)
        {
            this.VesselVisitId = vesselVisitId;
            this.DockId = dockId;
            this.OfficerId = officerId;
        }
    }
}