using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.Vessels.VesselVisits.Cargo
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum CargoTypeEnum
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
        public static string GetDescription(this CargoTypeEnum cargoType)
        {
            return cargoType switch
            {
                CargoTypeEnum.Refrigerated => "Refrigerated",
                CargoTypeEnum.General => "General",
                CargoTypeEnum.Hazardous => "Hazardous",
                CargoTypeEnum.Oversized => "Oversized",
                _ => throw new ArgumentOutOfRangeException(nameof(cargoType), cargoType, null)
            };
        }

        public static bool IsValidCargoType(string value)
        {
            return Enum.TryParse<CargoTypeEnum>(value, true, out _);
        }

        public static CargoTypeEnum FromString(string value)
        {
            if (Enum.TryParse<CargoTypeEnum>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid cargo type: {value}");
        }
    }
}