using System;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.DataRights
{
    public class DataRightsRequest : Entity<DataRightsRequestId>, IAggregateRoot
    {
        public string UserExternalId { get; private set; } // Auth0 ID
        public string UserEmail { get; private set; }
        public DataRightsRequestType RequestType { get; private set; }
        public DataRightsRequestStatus Status { get; private set; }
        public string Details { get; private set; } // Additional details about the request
        public string ResponseMessage { get; private set; } // Admin response
        public string ExportFormat { get; private set; } // For Access requests: "JSON" or "PDF"
        public DateTime RequestDate { get; private set; }
        public DateTime? CompletionDate { get; private set; }

        // EF Core
        protected DataRightsRequest() { }

        public DataRightsRequest(
            string userExternalId,
            string userEmail,
            DataRightsRequestType requestType,
            string details = null,
            string exportFormat = null)
        {
            if (string.IsNullOrWhiteSpace(userExternalId))
                throw new ArgumentException("User External ID is required");
            if (string.IsNullOrWhiteSpace(userEmail))
                throw new ArgumentException("User Email is required");

            if (requestType == DataRightsRequestType.Access && string.IsNullOrWhiteSpace(exportFormat))
                throw new ArgumentException("Export format is required for Access requests");

            this.Id = new DataRightsRequestId(Guid.NewGuid());
            this.UserExternalId = userExternalId;
            this.UserEmail = userEmail;
            this.RequestType = requestType;
            this.Status = DataRightsRequestStatus.Pending;
            this.Details = details;
            this.ExportFormat = exportFormat?.ToUpper();
            this.RequestDate = DateTime.UtcNow;
        }

        public void MarkAsInReview()
        {
            if (Status != DataRightsRequestStatus.Pending)
                throw new InvalidOperationException("Only pending requests can be marked as in review");
            
            Status = DataRightsRequestStatus.InReview;
        }

        public void MarkAsCompleted(string responseMessage = null)
        {
            if (Status == DataRightsRequestStatus.Completed || Status == DataRightsRequestStatus.Rejected)
                throw new InvalidOperationException("Request is already closed");

            Status = DataRightsRequestStatus.Completed;
            ResponseMessage = responseMessage;
            CompletionDate = DateTime.UtcNow;
        }

        public void MarkAsRejected(string reason)
        {
            if (string.IsNullOrWhiteSpace(reason))
                throw new ArgumentException("Rejection reason is required");

            if (Status == DataRightsRequestStatus.Completed || Status == DataRightsRequestStatus.Rejected)
                throw new InvalidOperationException("Request is already closed");

            Status = DataRightsRequestStatus.Rejected;
            ResponseMessage = reason;
            CompletionDate = DateTime.UtcNow;
        }
    }
}
