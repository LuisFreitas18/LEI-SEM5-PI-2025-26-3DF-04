using System;
using Newtonsoft.Json;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.Vessels.VesselVisits
{
    public class DecisionLog
    {
        public DateTime Timestamp { get; set; }
        public VisitStatusEnum DecisionStatus { get; set; }
        public string OfficerId { get; set; }

        [JsonConstructor]
        public DecisionLog(DateTime timestamp, VisitStatusEnum decisionStatus, string officerId)
        {
            this.Timestamp = timestamp;
            this.DecisionStatus = decisionStatus;
            this.OfficerId = officerId;
        }

        protected DecisionLog()
        {
        }

        public void Validate()
        {
            if (!Enum.IsDefined(typeof(VisitStatusEnum), DecisionStatus))
                throw new ArgumentException("Invalid DecisionStatus.");

            if (string.IsNullOrWhiteSpace(OfficerId))
                throw new ArgumentException("OfficerId cannot be null or empty.");
        }

        public void ChangeTimestamp(DateTime newTimestamp)
        {
            this.Timestamp = newTimestamp;
        }
        
        public void ChangeDecisionStatus(VisitStatusEnum newStatus)
        {
            if (!Enum.IsDefined(typeof(VisitStatusEnum), newStatus))
                throw new ArgumentException("Invalid DecisionStatus.");

            this.DecisionStatus = newStatus;
        }

        public void ChangeOfficerId(string newOfficerId)
        {
            if (string.IsNullOrWhiteSpace(newOfficerId))
                throw new ArgumentException("OfficerId cannot be null or empty.");

            this.OfficerId = newOfficerId;
        }
    }
}