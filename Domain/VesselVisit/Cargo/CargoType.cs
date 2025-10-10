using System;
using System.ComponentModel;

namespace PortManagement.Domain.Shared
{
    public enum CargoType
    {
        [Description("Refrigerated")]
        Refrigerated = 1,

        [Description("General")]
        General = 2,

        [Description("Hazardous")]
        Hazardous = 3,

        [Description("Oversized")]
        Oversized = 4
    }

    public static class CargoTypeExtensions
    {
        public static string GetDescription(this CargoType cargoType)
        {
            return cargoType switch
            {
                CargoType.Refrigerated => "Refrigerated",
                CargoType.General => "General",
                CargoType.Hazardous => "Hazardous",
                CargoType.Oversized => "Oversized",
                _ => throw new ArgumentOutOfRangeException(nameof(cargoType), cargoType, null)
            };
        }

        public static bool IsValidCargoType(string value)
        {
            return Enum.TryParse<CargoType>(value, true, out _);
        }

        public static CargoType FromString(string value)
        {
            if (Enum.TryParse<CargoType>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid cargo type: {value}");
        }
    }
}