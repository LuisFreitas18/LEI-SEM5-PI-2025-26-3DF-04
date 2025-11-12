using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.StaffMembers
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum StaffStatus
    {
        [Description("Available")]
        Available = 1,

        [Description("Unavailable")]
        Unavailable = 2,

        [Description("Inactive")]
        Inactive = 3
    }

    public static class StaffStatusExtensions
    {
        public static string GetDescription(this StaffStatus status)
        {
            return status switch
            {
                StaffStatus.Available => "Available",
                StaffStatus.Unavailable => "Unavailable",
                StaffStatus.Inactive => "Inactive",
                _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
            };
        }

        public static bool IsValidStaffStatus(string value)
        {
            return Enum.TryParse<StaffStatus>(value, true, out _);
        }

        public static StaffStatus FromString(string value)
        {
            if (Enum.TryParse<StaffStatus>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid staff status: {value}");
        }
    }
}
