using System;

namespace PortManagement.Domain.PrivacyPolicies
{
    public class PolicyAcceptanceStatusDto
    {
        public bool HasAccepted { get; set; }
        public Guid? ActivePolicyId { get; set; }
        public string ActivePolicyVersion { get; set; }
        public DateTime? AcceptedAt { get; set; }
    }
}
