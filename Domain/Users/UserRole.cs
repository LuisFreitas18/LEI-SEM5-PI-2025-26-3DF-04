using System.Text.Json.Serialization;

namespace PortManagement.Domain.Users
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum UserRole
    {
        Administrator = 0,
        PortAuthorityOfficer = 1,
        LogisticsOperator = 2,
        ShippingAgentRepresentative = 3,
        PortOperator = 4,
        HRManager = 5,
        PortOperationsSupervisor = 6
    }
}
