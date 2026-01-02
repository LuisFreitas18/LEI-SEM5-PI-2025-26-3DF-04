using System;

namespace PortManagement.Domain.PrivacyPolicies
{
    public class PrivacyPolicyDto
    {
        public Guid Id { get; set; }
        public string Version { get; set; }
        public string Content { get; set; }
        public DateTime EffectiveDate { get; set; }
        public string CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsActive { get; set; }
    }
}
