using System;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class RejectVesselVisitDto
    {
        public string RejectionReason { get; set; }
        public string OfficerId { get; set; }
        
        public RejectVesselVisitDto(string rejectionReason, string officerId)
        {
            this.RejectionReason = rejectionReason;
            this.OfficerId = officerId;
        }
    }
}