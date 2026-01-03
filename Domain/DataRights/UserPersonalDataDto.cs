using System;
using System.Collections.Generic;

namespace PortManagement.Domain.DataRights
{
    /// <summary>
    /// DTO containing all personal data for a user (GDPR Article 15 - Right to Access)
    /// </summary>
    public class UserPersonalDataDto
    {
        public string ExportDate { get; set; }
        public string ExportFormat { get; set; }
        public UserInfoDto UserInfo { get; set; }
        public List<PrivacyAcceptanceDto> PrivacyAcceptances { get; set; }
        public List<DataRightsRequestDto> DataRightsRequests { get; set; }
        public SystemUsageDto SystemUsage { get; set; }
    }

    public class UserInfoDto
    {
        public string ExternalUserId { get; set; }
        public string Email { get; set; }
        public string Name { get; set; }
        public List<string> Roles { get; set; }
        public string Status { get; set; }
        public DateTime? RegistrationDate { get; set; }
        public DateTime? LastLoginDate { get; set; }
    }

    public class PrivacyAcceptanceDto
    {
        public string PolicyVersion { get; set; }
        public DateTime AcceptanceDate { get; set; }
        public string IpAddress { get; set; }
    }

    public class SystemUsageDto
    {
        public int TotalLogins { get; set; }
        public DateTime? LastActivityDate { get; set; }
        public string PreferredLanguage { get; set; }
    }
}
