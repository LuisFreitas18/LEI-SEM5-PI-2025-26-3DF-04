using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.StorageAreas
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum StorageTypeEnum
    {
        [Description("Yard")]
        Yard = 1,

        [Description("Warehouse")]
        Warehouse = 2,
    }

    public static class StorageTypeExtensions
    {
        public static string GetDescription(this StorageTypeEnum storageType)
        {
            return storageType switch
            {
                StorageTypeEnum.Yard => "Yard",
                StorageTypeEnum.Warehouse => "Warehouse",
                _ => throw new ArgumentOutOfRangeException(nameof(storageType), storageType, null)
            };
        }

        public static bool IsValidStorageType(string value)
        {
            return Enum.TryParse<StorageTypeEnum>(value, true, out _);
        }

        public static StorageTypeEnum FromString(string value)
        {
            if (Enum.TryParse<StorageTypeEnum>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid storage type: {value}");
        }
    }
}