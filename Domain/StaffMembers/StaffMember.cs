/* using System;
using System.Collections.Generic;
using PortManagement.Domain.Shared;
//using PortManagement.Domain.Qualifications;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffMember : Entity<StaffId>, IAggregateRoot
    {
        public ShortName ShortName { get; private set; }
        public StaffEmail Email { get; private set; }
        public StaffPhone Phone { get; private set; }
        public OperationalWindow OperationalWindow { get; private set; }
        public StaffStatus Status { get; private set; }
        //public ICollection<Qualification> Qualifications { get; private set; } = new List<Qualification>();
        public AuditRecord? AuditRecord { get; private set; }

        protected StaffMember() { }

        public StaffMember(StaffId id, ShortName name, StaffEmail email, StaffPhone phone, OperationalWindow window)
        {
            Id = id ?? throw new BusinessRuleValidationException("Id cannot be null.");
            ShortName = name ?? throw new BusinessRuleValidationException("ShortName is required.");
            Email = email ?? throw new BusinessRuleValidationException("Email is required.");
            Phone = phone ?? throw new BusinessRuleValidationException("Phone is required.");
            OperationalWindow = window ?? throw new BusinessRuleValidationException("Operational window is required.");
            Status = StaffStatus.Available;
        }

        public void SetUnavailable() => Status = StaffStatus.Unavailable;

        public void SetAvailable() => Status = StaffStatus.Available;

        public void Deactivate(string reason)
        {
            if (Status == StaffStatus.Inactive)
                throw new BusinessRuleValidationException("Staff member already inactive.");

            Status = StaffStatus.Inactive;
            AuditRecord = new AuditRecord(DateTime.UtcNow, reason);
        }

        public void Reactivate()
        {
            if (Status != StaffStatus.Inactive)
                throw new BusinessRuleValidationException("Only inactive staff can be reactivated.");

            Status = StaffStatus.Available;
            AuditRecord = null;
        }
    }
}
*/
