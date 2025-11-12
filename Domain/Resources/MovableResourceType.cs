using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.Resources
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum MovableResourceType
    {
        [Description("YardCrane")]
        YardCrane = 1,

        [Description("Truck")]
        Truck = 2
    }

    public static class MovableResourceTypeExtensions
    {
        public static string GetDescription(this MovableResourceType resourceType)
        {
            return resourceType switch
            {
                MovableResourceType.YardCrane => "Yard Crane",
                MovableResourceType.Truck => "Truck",
                _ => throw new ArgumentOutOfRangeException(nameof(resourceType), resourceType, null)
            };
        }

        public static bool IsValidMovableResourceType(string value)
        {
            return Enum.TryParse<MovableResourceType>(value, true, out _);
        }

        public static MovableResourceType FromString(string value)
        {
            if (Enum.TryParse<MovableResourceType>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid movable resource type: {value}");
        }
    }
}