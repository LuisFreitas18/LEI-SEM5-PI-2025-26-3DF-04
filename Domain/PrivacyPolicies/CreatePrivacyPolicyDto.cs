using System;

namespace PortManagement.Domain.PrivacyPolicies
{
    public class CreatePrivacyPolicyDto
    {
        public string Version { get; set; }
        public string Content { get; set; }
        public DateTime EffectiveDate { get; set; }
    }
}
