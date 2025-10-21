using System;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;
using PortManagement.Domain.Docks;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.Resources
{
    public class Resource : Entity<ResourceCode>, IAggregateRoot
    {
        public string Code { get; private set; }
        public ResourceDescription Description { get; private set; }
        public ResourceType Type { get; private set; }
        public ResourceCapacity Capacity { get; private set; }
        public ResourceStatus Status { get; private set; }
        public SetupTime SetupTime { get; private set; } // CORRIGIDO: Value Object

        public List<Dock> AssignedDocks { get; private set; }
        
        // Navigation: Resource MANY-TO-MANY Qualifications (requirements)
        private readonly List<QualificationCode> _requiredQualifications;
        public IReadOnlyList<QualificationCode> RequiredQualifications => _requiredQualifications.AsReadOnly();

        // Navigation : Resource MANY-TO-MANY VesselVisits
        public List<VesselVisit> VesselVisits { get; private set; }


        protected Resource()
        {
            _requiredQualifications = new List<QualificationCode>();
            AssignedDocks = new List<Dock>();
            VesselVisits = new List<VesselVisit>();
        }

        public Resource(string code, ResourceDescription description, ResourceType type, 
                       ResourceCapacity capacity, SetupTime setupTime)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Resource code cannot be empty.");

            var normalizedCode = ValidateAndNormalizeCode(code);
            
            this.Id = new ResourceCode(normalizedCode);
            this.Code = normalizedCode;
            this.Description = description ?? throw new BusinessRuleValidationException("Resource description is required.");
            this.Type = type ?? throw new BusinessRuleValidationException("Resource type is required.");
            this.Capacity = capacity ?? throw new BusinessRuleValidationException("Resource capacity is required.");
            this.SetupTime = setupTime ?? throw new BusinessRuleValidationException("Setup time is required.");
            this.Status = ResourceStatus.Active;


            _requiredQualifications = new List<QualificationCode>();
            AssignedDocks = new List<Dock>();
            VesselVisits = new List<VesselVisit>();
        }

        public void UpdateDescription(ResourceDescription description)
        {
            this.Description = description ?? throw new BusinessRuleValidationException("Resource description is required.");
        }

        public void UpdateCapacity(ResourceCapacity capacity)
        {
            this.Capacity = capacity ?? throw new BusinessRuleValidationException("Resource capacity is required.");
        }

        public void UpdateSetupTime(SetupTime setupTime)
        {
            this.SetupTime = setupTime ?? throw new BusinessRuleValidationException("Setup time is required.");
        }

        public void AssignToDock(Dock dock)
        {
            if (dock == null)
                throw new BusinessRuleValidationException("Dock cannot be null.");

            if (AssignedDocks.Any(d => d.Id.Equals(dock.Id)))
                throw new BusinessRuleValidationException($"Resource is already assigned to dock '{dock.DockName}'.");

            AssignedDocks.Add(dock);
        }

                public void UnassignFromDock(Dock dock)
        {
            if (dock == null)
                throw new BusinessRuleValidationException("Dock cannot be null.");

            var existingDock = AssignedDocks.FirstOrDefault(d => d.Id.Equals(dock.Id));
            if (existingDock == null)
                throw new BusinessRuleValidationException($"Resource is not assigned to dock '{dock.DockName}'.");

            AssignedDocks.Remove(existingDock);
        }

        public void UnassignFromAllDocks()
        {
            AssignedDocks.Clear();
        }

        public void UpdateAssignedDocks(List<Dock> newDocks)
        {
            if (newDocks == null)
                throw new BusinessRuleValidationException("Docks list cannot be null.");

            AssignedDocks.Clear();
            foreach (var dock in newDocks)
            {
                if (dock != null)
                {
                    AssignedDocks.Add(dock);
                }
            }
        }

        public bool IsAssignedToDock(DockId dockId)
        {
            return AssignedDocks.Any(d => d.Id.Equals(dockId));
        }

        public IReadOnlyList<Dock> GetAssignedDocks()
        {
            return AssignedDocks.AsReadOnly();
        }

        public void Activate()
        {
            if (Status == ResourceStatus.Active)
                throw new BusinessRuleValidationException("Resource is already active.");
            
            this.Status = ResourceStatus.Active;
        }

        public void Deactivate()
        {
            if (Status == ResourceStatus.Inactive)
                throw new BusinessRuleValidationException("Resource is already inactive.");
            
            this.Status = ResourceStatus.Inactive;
        }

        public void SetMaintenance()
        {
            this.Status = ResourceStatus.Maintenance;
        }

        public void AddQualificationRequirement(QualificationCode qualificationCode)
        {
            if (qualificationCode == null)
                throw new BusinessRuleValidationException("Qualification code cannot be null.");

            if (_requiredQualifications.Contains(qualificationCode))
                throw new BusinessRuleValidationException($"Resource already requires qualification '{qualificationCode.AsString()}'.");

            _requiredQualifications.Add(qualificationCode);
        }

        public void RemoveQualificationRequirement(QualificationCode qualificationCode)
        {
            if (qualificationCode == null)
                throw new BusinessRuleValidationException("Qualification code cannot be null.");

            if (!_requiredQualifications.Contains(qualificationCode))
                throw new BusinessRuleValidationException($"Resource does not require qualification '{qualificationCode.AsString()}'.");

            _requiredQualifications.Remove(qualificationCode);
        }

        public bool IsAvailable => Status == ResourceStatus.Active;


        private static string ValidateAndNormalizeCode(string code)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Resource code cannot be empty.");
            
            if (code.Length > 20)
                throw new BusinessRuleValidationException("Resource code cannot exceed 20 characters.");

            if (!System.Text.RegularExpressions.Regex.IsMatch(code, @"^[A-Za-z0-9_-]+$"))
                throw new BusinessRuleValidationException("Resource code must contain only letters, numbers, underscores, and hyphens.");

            return code.Trim().ToUpper();
        }
    }
}
