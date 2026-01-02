using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.PrivacyPolicies
{
    /// <summary>
    /// Privacy Policy entity - US 4.5.1
    /// Represents a version of the system's privacy policy for GDPR compliance
    /// </summary>
    public class PrivacyPolicy : Entity<PrivacyPolicyId>, IAggregateRoot
    {
        public string Version { get; private set; }
        public string Content { get; private set; }
        public DateTime EffectiveDate { get; private set; }
        public string CreatedBy { get; private set; }
        public DateTime CreatedAt { get; private set; }
        public bool IsActive { get; private set; }

        // EF Constructor
        protected PrivacyPolicy() { }

        public PrivacyPolicy(PrivacyPolicyId id, string version, string content, DateTime effectiveDate, string createdBy)
        {
            if (string.IsNullOrWhiteSpace(version))
                throw new BusinessRuleValidationException("Version is required.");
            
            if (string.IsNullOrWhiteSpace(content))
                throw new BusinessRuleValidationException("Content is required.");
            
            if (content.Length < 100)
                throw new BusinessRuleValidationException("Content must be at least 100 characters.");
            
            if (string.IsNullOrWhiteSpace(createdBy))
                throw new BusinessRuleValidationException("CreatedBy is required.");

            this.Id = id;
            this.Version = version;
            this.Content = content;
            this.EffectiveDate = effectiveDate;
            this.CreatedBy = createdBy;
            this.CreatedAt = DateTime.UtcNow;
            this.IsActive = true;
        }

        public void Deactivate()
        {
            this.IsActive = false;
        }

        public void UpdateContent(string content)
        {
            if (string.IsNullOrWhiteSpace(content))
                throw new BusinessRuleValidationException("Content is required.");
            
            if (content.Length < 100)
                throw new BusinessRuleValidationException("Content must be at least 100 characters.");

            this.Content = content;
        }
    }
}
