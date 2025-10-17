using System;
using System.Collections.Generic;

namespace PortManagement.Domain.StaffMembers
{
    public class CreatingStaffMemberDto
    {
        public string ShortName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }

        // Operational window
        public DayOfWeek StartDay { get; set; }
        public DayOfWeek EndDay { get; set; }
        public TimeSpan StartHour { get; set; }
        public TimeSpan EndHour { get; set; }
        public List<string> Qualifications { get; set; } = new List<string>();
    }
}
