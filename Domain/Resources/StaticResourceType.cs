using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.Resources
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum StaticResourceType
    {
        [Description("STS_Crane")]
        STS_Crane = 1
    }

    public static class StaticResourceTypeExtensions
    {
        public static string GetDescription(this StaticResourceType resourceType)
        {
            return resourceType switch
            {
                StaticResourceType.STS_Crane => "STS Crane",
                _ => throw new ArgumentOutOfRangeException(nameof(resourceType), resourceType, null)
            };
        }

        public static bool IsValidStaticResourceType(string value)
        {
            return Enum.TryParse<StaticResourceType>(value, true, out _);
        }

        public static StaticResourceType FromString(string value)
        {
            if (Enum.TryParse<StaticResourceType>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid static resource type: {value}");
        }
    }
}