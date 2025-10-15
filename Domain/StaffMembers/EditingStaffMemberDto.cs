using System;

namespace PortManagement.Domain.StaffMembers
{
    public class EditingStaffMemberDto
    {
        public string Id { get; set; }

        public string ShortName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }

        // Operational window
        public DayOfWeek StartDay { get; set; }
        public DayOfWeek EndDay { get; set; }
        public TimeSpan StartHour { get; set; }
        public TimeSpan EndHour { get; set; }
    }
}
