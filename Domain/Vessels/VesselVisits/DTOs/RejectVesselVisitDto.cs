using System;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class RejectVesselVisitDto
    {
        public Guid VesselVisitId { get; set; }
        public string RejectionReason { get; set; }
        public string OfficerId { get; set; }
        
        public RejectVesselVisitDto(Guid vesselVisitId, string rejectionReason, string officerId)
        {
            this.VesselVisitId = vesselVisitId;
            this.RejectionReason = rejectionReason;
            this.OfficerId = officerId;
        }
    }
}