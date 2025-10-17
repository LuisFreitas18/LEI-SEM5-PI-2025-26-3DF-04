using System;
using System.Collections.Generic;

namespace PortManagement.Domain.StaffMembers
{
    public class PatchingStaffMemberDto
    {
        public string Id { get; set; }
        public string ShortName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public DayOfWeek? StartDay { get; set; }
        public DayOfWeek? EndDay { get; set; }
        public TimeSpan? StartHour { get; set; }
        public TimeSpan? EndHour { get; set; }
        // Para patch: null = não mexe, [] = remove todas, lista = substitui
        public List<string> Qualifications { get; set; }

        // Status opcional para patch
        public string Status { get; set; }
    }
}
