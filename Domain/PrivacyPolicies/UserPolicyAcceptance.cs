using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.PrivacyPolicies
{
    /// <summary>
    /// User Policy Acceptance entity - US 4.5.1
    /// Records when a user accepted a specific privacy policy version
    /// </summary>
    public class UserPolicyAcceptance : Entity<UserPolicyAcceptanceId>, IAggregateRoot
    {
        public string UserId { get; private set; }
        public PrivacyPolicyId PrivacyPolicyId { get; private set; }
        public DateTime AcceptedAt { get; private set; }
        public string IpAddress { get; private set; }

        // Navigation property
        public PrivacyPolicy PrivacyPolicy { get; private set; }

        // EF Constructor
        protected UserPolicyAcceptance() { }

        public UserPolicyAcceptance(UserPolicyAcceptanceId id, string userId, PrivacyPolicyId privacyPolicyId, string ipAddress)
        {
            if (string.IsNullOrWhiteSpace(userId))
                throw new BusinessRuleValidationException("UserId is required.");

            if (privacyPolicyId == null)
                throw new BusinessRuleValidationException("PrivacyPolicyId is required.");

            this.Id = id;
            this.UserId = userId;
            this.PrivacyPolicyId = privacyPolicyId;
            this.AcceptedAt = DateTime.UtcNow;
            this.IpAddress = ipAddress ?? "Unknown";
        }
    }
}
