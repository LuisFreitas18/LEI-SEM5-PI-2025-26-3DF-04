using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.Resources
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum ResourceStatus
    {
        [Description("Active")]
        Active = 1,

        [Description("Inactive")]
        Inactive = 2,

        [Description("Maintenance")]
        Maintenance = 3
    }

    public static class ResourceStatusExtensions
    {
        public static string GetDescription(this ResourceStatus status)
        {
            return status switch
            {
                ResourceStatus.Active => "Active",
                ResourceStatus.Inactive => "Inactive",
                ResourceStatus.Maintenance => "Maintenance",
                _ => throw new ArgumentOutOfRangeException(nameof(status), status, null)
            };
        }

        public static bool IsValidResourceStatus(string value)
        {
            return Enum.TryParse<ResourceStatus>(value, true, out _);
        }

        public static ResourceStatus FromString(string value)
        {
            if (Enum.TryParse<ResourceStatus>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid resource status: {value}");
        }
    }
}