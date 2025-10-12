using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.StaffMembers
{
    public class AuditRecord : IValueObject
    {
        public DateTime DeactivationDate { get; private set; }
        public string Reason { get; private set; }

        public AuditRecord(DateTime date, string reason)
        {
            DeactivationDate = date;
            Reason = string.IsNullOrWhiteSpace(reason) ? "No reason specified" : reason.Trim();
        }

        public override string ToString()
            => $"{DeactivationDate:yyyy-MM-dd HH:mm} - {Reason}";
    }
}
