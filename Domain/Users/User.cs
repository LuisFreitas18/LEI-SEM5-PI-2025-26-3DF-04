using System;
using System.Collections.Generic;
using System.Linq;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Users
{
    public class User : Entity<UserId>, IAggregateRoot
    {
        public string ExternalUserId { get; private set; }
        public string Email { get; private set; }
        public string Name { get; private set; }
        public List<UserRole> Roles { get; private set; } = new List<UserRole>();
        public UserStatus Status { get; private set; } = UserStatus.Deactivated;
        public string ActivationToken { get; private set; }
        public DateTime? ActivationTokenExpiresAt { get; private set; }
        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; private set; }
        public DateTime? LastLoginDate { get; private set; }
        public int TotalLogins { get; private set; } = 0;

        protected User() { }

        public User(UserId id, string externalUserId, string email, string name, IEnumerable<UserRole> roles)
        {
            if (id == null) throw new BusinessRuleValidationException("User id is required.");
            if (string.IsNullOrWhiteSpace(externalUserId)) throw new BusinessRuleValidationException("IAM user id is required.");
            if (string.IsNullOrWhiteSpace(email)) throw new BusinessRuleValidationException("Email is required.");
            if (string.IsNullOrWhiteSpace(name)) throw new BusinessRuleValidationException("Name is required.");

            var normalizedRoles = NormalizeRoles(roles);
            if (normalizedRoles.Count == 0)
                throw new BusinessRuleValidationException("At least one internal role is required.");

            Id = id;
            ExternalUserId = externalUserId.Trim();
            Email = email.Trim();
            Name = name.Trim();
            Roles = normalizedRoles;
            Status = UserStatus.Deactivated;
            CreatedAt = DateTime.UtcNow;
        }

        // Constructor for Auth0 users without roles (auto-created on first login)
        public User(string externalUserId, string email, string name)
        {
            if (string.IsNullOrWhiteSpace(externalUserId)) throw new BusinessRuleValidationException("IAM user id is required.");
            
            // Allow fallback values for email/name if Auth0 doesn't provide them
            var finalEmail = string.IsNullOrWhiteSpace(email) ? $"{externalUserId}@auth0.user" : email.Trim();
            var finalName = string.IsNullOrWhiteSpace(name) ? "Auth0 User" : name.Trim();

            Id = new UserId(Guid.NewGuid());
            ExternalUserId = externalUserId.Trim();
            Email = finalEmail;
            Name = finalName;
            Roles = new List<UserRole>(); // No roles initially
            Status = UserStatus.Active; // Auto-activated for Auth0 users
            CreatedAt = DateTime.UtcNow;
        }

        public void UpdateProfile(string email, string name)
        {
            if (!string.IsNullOrWhiteSpace(email))
                Email = email.Trim();
            if (!string.IsNullOrWhiteSpace(name))
                Name = name.Trim();

            UpdatedAt = DateTime.UtcNow;
        }

        public void SetExternalUserId(string externalUserId)
        {
            if (string.IsNullOrWhiteSpace(externalUserId))
                throw new BusinessRuleValidationException("IAM user id is required.");

            ExternalUserId = externalUserId.Trim();
            UpdatedAt = DateTime.UtcNow;
        }

        public void AssignRoles(IEnumerable<UserRole> roles)
        {
            var normalizedRoles = NormalizeRoles(roles);
            if (normalizedRoles.Count == 0)
                throw new BusinessRuleValidationException("At least one internal role is required.");

            Roles = normalizedRoles;
            UpdatedAt = DateTime.UtcNow;
        }

        public string EnsureActivationToken(int ttlHours)
        {
            var shouldRefresh = string.IsNullOrWhiteSpace(ActivationToken) ||
                !ActivationTokenExpiresAt.HasValue ||
                ActivationTokenExpiresAt <= DateTime.UtcNow;

            if (shouldRefresh)
            {
                ActivationToken = Guid.NewGuid().ToString("N");
                ActivationTokenExpiresAt = DateTime.UtcNow.AddHours(ttlHours > 0 ? ttlHours : 72);
                UpdatedAt = DateTime.UtcNow;
            }

            return ActivationToken;
        }

        public void Activate()
        {
            Status = UserStatus.Active;
            ActivationToken = null;
            ActivationTokenExpiresAt = null;
            UpdatedAt = DateTime.UtcNow;
        }

        public void Deactivate()
        {
            Status = UserStatus.Deactivated;
            UpdatedAt = DateTime.UtcNow;
        }

        public void UpdateLastLogin()
        {
            LastLoginDate = DateTime.UtcNow;
            TotalLogins++;
        }

        public void ResetLoginStatistics()
        {
            LastLoginDate = null;
            TotalLogins = 0;
            UpdatedAt = DateTime.UtcNow;
        }

        private static List<UserRole> NormalizeRoles(IEnumerable<UserRole> roles)
        {
            return roles?
                .Where(r => Enum.IsDefined(typeof(UserRole), r))
                .Distinct()
                .ToList() ?? new List<UserRole>();
        }
    }
}
