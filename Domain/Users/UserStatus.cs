using System.Text.Json.Serialization;

namespace PortManagement.Domain.Users
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum UserStatus
    {
        Deactivated = 0,
        Active = 1
    }
}
