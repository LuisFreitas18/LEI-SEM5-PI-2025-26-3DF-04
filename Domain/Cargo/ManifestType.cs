using System;
using System.ComponentModel;

namespace PortManagement.Domain.Cargo
{
    public enum ManifestType
    {
        [Description("Loading")]
        Loading = 1,
        
        [Description("Unloading")]
        Unloading = 2
    }

    public static class ManifestTypeExtensions
    {
        public static string GetDescription(this ManifestType manifestType)
        {
            return manifestType switch
            {
                ManifestType.Loading => "Loading",
                ManifestType.Unloading => "Unloading",
                _ => throw new ArgumentOutOfRangeException(nameof(manifestType), manifestType, null)
            };
        }

        public static bool IsValidManifestType(string value)
        {
            return Enum.TryParse<ManifestType>(value, true, out _);
        }

        public static ManifestType FromString(string value)
        {
            if (Enum.TryParse<ManifestType>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid manifest type: {value}");
        }
    }
}