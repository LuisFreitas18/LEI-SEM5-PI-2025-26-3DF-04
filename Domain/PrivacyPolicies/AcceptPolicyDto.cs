using System;

namespace PortManagement.Domain.PrivacyPolicies
{
    public class AcceptPolicyDto
    {
        public Guid PrivacyPolicyId { get; set; }
        public string IpAddress { get; set; }
    }
}
