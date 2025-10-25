using System;
using System.ComponentModel;
using System.Text.Json.Serialization;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum VisitStatusEnum
    {
        [Description("In Progress")]
        InProgress = 1,

        [Description("Submitted")]
        Submitted = 2,

        [Description("Approved")]
        Approved = 3,

        [Description("Rejected")]
        Rejected = 4
    }

    public static class VisitStatusExtensions
    {
        public static string GetDescription(this VisitStatusEnum visitStatus)
        {
            return visitStatus switch
            {
                VisitStatusEnum.InProgress => "In Progress",
                VisitStatusEnum.Submitted => "Submitted",
                VisitStatusEnum.Approved => "Approved",
                VisitStatusEnum.Rejected => "Rejected",
                _ => throw new ArgumentOutOfRangeException(nameof(visitStatus), visitStatus, null)
            };
        }

        public static bool IsValidVisitStatus(string value)
        {
            return Enum.TryParse<VisitStatusEnum>(value, true, out _);
        }

        public static VisitStatusEnum FromString(string value)
        {
            if (Enum.TryParse<VisitStatusEnum>(value, true, out var result))
                return result;

            throw new ArgumentException($"Invalid visit status: {value}");
        }
    }
}