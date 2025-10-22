 using System;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.StaffMembers
{
    public class StaffMember : Entity<StaffId>, IAggregateRoot
    {
        public ShortName ShortName { get; private set; }
        public StaffEmail Email { get; private set; }
        public StaffPhone Phone { get; private set; }
        public OperationalWindow OperationalWindow { get; private set; }
        public StaffStatus Status { get; private set; }
        public ICollection<Qualification> Qualifications { get; private set; } = new List<Qualification>();
        public AuditRecord AuditRecord { get; private set; }

        // Navigation : StaffMember MANY-TO-MANY VesselVisits
        public List<VesselVisit> VesselVisits { get; private set; }

        protected StaffMember() 
        {
            Qualifications = new List<Qualification>();
            VesselVisits = new List<VesselVisit>();
        }

        public StaffMember(StaffId id, ShortName name, StaffEmail email, StaffPhone phone, OperationalWindow window)
        {
            Id = id ?? throw new BusinessRuleValidationException("Id cannot be null.");
            ShortName = name ?? throw new BusinessRuleValidationException("ShortName is required.");
            Email = email ?? throw new BusinessRuleValidationException("Email is required.");
            Phone = phone ?? throw new BusinessRuleValidationException("Phone is required.");
            OperationalWindow = window ?? throw new BusinessRuleValidationException("Operational window is required.");
            Status = StaffStatus.Available;
            VesselVisits = new List<VesselVisit>();
        }

        public void SetUnavailable() => Status = StaffStatus.Unavailable;

        public void SetAvailable() => Status = StaffStatus.Available;

        public void ChangeShortName(ShortName name)
        {
            if (name == null) throw new BusinessRuleValidationException("ShortName is required.");
            ShortName = name;
        }

        public void ChangeEmail(StaffEmail email)
        {
            if (email == null) throw new BusinessRuleValidationException("Email is required.");
            Email = email;
        }

        public void ChangePhone(StaffPhone phone)
        {
            if (phone == null) throw new BusinessRuleValidationException("Phone is required.");
            Phone = phone;
        }

        public void ChangeOperationalWindow(OperationalWindow window)
        {
            if (window == null) throw new BusinessRuleValidationException("Operational window is required.");
            OperationalWindow = window;
        }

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

        public void AddQualification(Qualification qualification)
        {
            if (qualification == null)
                throw new BusinessRuleValidationException("Qualification cannot be null.");

            if (Qualifications.Any(q => q.Id.Equals(qualification.Id)))
                throw new BusinessRuleValidationException($"Staff member already has qualification '{qualification.Code}'.");

            Qualifications.Add(qualification);
        }

        public void RemoveQualification(QualificationCode qualificationCode)
        {
            if (qualificationCode == null)
                throw new BusinessRuleValidationException("Qualification code cannot be null.");

            var qualification = Qualifications.FirstOrDefault(q => q.Id.Equals(qualificationCode));
            if (qualification == null)
                throw new BusinessRuleValidationException($"Staff member does not have qualification '{qualificationCode.AsString()}'.");

            Qualifications.Remove(qualification);
        }

        public void UpdateQualifications(IEnumerable<Qualification> newQualifications)
        {
            if (newQualifications == null)
                throw new BusinessRuleValidationException("Qualifications list cannot be null.");

            // Clear existing qualifications and add new ones
            Qualifications.Clear();
            foreach (var qual in newQualifications)
            {
                if (qual == null)
                    throw new BusinessRuleValidationException("Qualification cannot be null.");
                
                if (Qualifications.Any(q => q.Id.Equals(qual.Id)))
                    throw new BusinessRuleValidationException($"Duplicate qualification '{qual.Code}' in the list.");

                Qualifications.Add(qual);
            }
        }

        public IReadOnlyCollection<Qualification> GetQualifications()
        {
            return Qualifications.ToList().AsReadOnly();
        }
    }
}

