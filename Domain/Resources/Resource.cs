using System;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Qualifications;

namespace PortManagement.Domain.Resources
{
    public class Resource : Entity<ResourceCode>, IAggregateRoot
    {
        public string Code { get; private set; }
        public ResourceDescription Description { get; private set; }
        public ResourceType Type { get; private set; }
        public ResourceCapacity Capacity { get; private set; }
        public ResourceStatus Status { get; private set; }
        public int SetupTimeMinutes { get; private set; } // Agora é apenas um int
        public string AssignedArea { get; private set; } // e.g., "Dock A", "Yard B"
        
        // Navigation: Resource MANY-TO-MANY Qualifications (requirements)
        private readonly List<QualificationCode> _requiredQualifications;
        public IReadOnlyList<QualificationCode> RequiredQualifications => _requiredQualifications.AsReadOnly();

        public DateTime CreatedAt { get; private set; }
        public DateTime? UpdatedAt { get; private set; }

        protected Resource()
        {
            _requiredQualifications = new List<QualificationCode>();
        }

        public Resource(string code, ResourceDescription description, ResourceType type, 
                       ResourceCapacity capacity, int setupTimeMinutes, string assignedArea = null)
        {
            if (string.IsNullOrWhiteSpace(code))
                throw new BusinessRuleValidationException("Resource code cannot be empty.");

            var normalizedCode = ValidateAndNormalizeCode(code);
            
            this.Id = new ResourceCode(normalizedCode);
            this.Code = normalizedCode;
            this.Description = description ?? throw new BusinessRuleValidationException("Resource description is required.");
            this.Type = type ?? throw new BusinessRuleValidationException("Resource type is required.");
            this.Capacity = capacity ?? throw new BusinessRuleValidationException("Resource capacity is required.");
            this.SetupTimeMinutes = ValidateSetupTime(setupTimeMinutes);
            this.AssignedArea = assignedArea?.Trim();
            this.Status = ResourceStatus.Active;
            this.CreatedAt = DateTime.UtcNow;
            
            _requiredQualifications = new List<QualificationCode>();
        }

        public void UpdateDescription(ResourceDescription description)
        {
            this.Description = description ?? throw new BusinessRuleValidationException("Resource description is required.");
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateCapacity(ResourceCapacity capacity)
        {
            this.Capacity = capacity ?? throw new BusinessRuleValidationException("Resource capacity is required.");
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateSetupTime(int setupTimeMinutes)
        {
            this.SetupTimeMinutes = ValidateSetupTime(setupTimeMinutes);
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateAssignedArea(string assignedArea)
        {
            this.AssignedArea = assignedArea?.Trim();
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void Activate()
        {
            if (Status == ResourceStatus.Active)
                throw new BusinessRuleValidationException("Resource is already active.");
            
            this.Status = ResourceStatus.Active;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void Deactivate()
        {
            if (Status == ResourceStatus.Inactive)
                throw new BusinessRuleValidationException("Resource is already inactive.");
            
            this.Status = ResourceStatus.Inactive;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void SetMaintenance()
        {
            this.Status = ResourceStatus.Maintenance;
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void AddQualificationRequirement(QualificationCode qualificationCode)
        {
            if (qualificationCode == null)
                throw new BusinessRuleValidationException("Qualification code cannot be null.");

            if (_requiredQualifications.Contains(qualificationCode))
                throw new BusinessRuleValidationException($"Resource already requires qualification '{qualificationCode.AsString()}'.");

            _requiredQualifications.Add(qualificationCode);
            this.UpdatedAt = DateTime.UtcNow;
        }

        public void RemoveQualificationRequirement(QualificationCode qualificationCode)
        {
            if (qualificationCode == null)
                throw new BusinessRuleValidationException("Qualification code cannot be null.");

            if (!_requiredQualifications.Contains(qualificationCode))
                throw new BusinessRuleValidationException($"Resource does not require qualification '{qualificationCode.AsString()}'.");

            _requiredQualifications.Remove(qualificationCode);
            this.UpdatedAt = DateTime.UtcNow;
        }

        public bool IsAvailable()
        {
            return Status == ResourceStatus.Active;
        }

        private static int ValidateSetupTime(int setupTimeMinutes)
        {
            if (setupTimeMinutes < 0)
                throw new BusinessRuleValidationException("Setup time cannot be negative.");
            
            if (setupTimeMinutes > 1440) // 24 hours
                throw new BusinessRuleValidationException("Setup time cannot exceed 24 hours (1440 minutes).");

            return setupTimeMinutes;
        }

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