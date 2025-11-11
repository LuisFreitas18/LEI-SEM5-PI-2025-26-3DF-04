using System;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class ApproveVesselVisitDto
    {
        public Guid DockId { get; set; }
        public string OfficerId { get; set; }

        public ApproveVesselVisitDto(Guid dockId, string officerId)
        {
            this.DockId = dockId;
            this.OfficerId = officerId;
        }
    }
}