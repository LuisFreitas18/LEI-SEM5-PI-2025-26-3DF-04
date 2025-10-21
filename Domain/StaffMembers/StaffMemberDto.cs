using System;
using System.Collections.Generic;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffMemberDto
    {
        public string Id { get; set; }

        public string ShortName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }

        public DayOfWeek StartDay { get; set; }
        public DayOfWeek EndDay { get; set; }
        public TimeSpan StartHour { get; set; }
        public TimeSpan EndHour { get; set; }

        public string Status { get; set; }

        public DateTime? AuditTimestamp { get; set; }
        public string AuditReason { get; set; }

        public List<string> VesselVisitIds { get; set; }
    public List<PortManagement.Domain.Qualifications.CreatingQualificationDto> Qualifications { get; set; }
    }
}
