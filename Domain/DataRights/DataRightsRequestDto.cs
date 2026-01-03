using System;

namespace PortManagement.Domain.DataRights
{
    public class DataRightsRequestDto
    {
        public Guid Id { get; set; }
        public string UserExternalId { get; set; }
        public string UserEmail { get; set; }
        public string RequestType { get; set; }
        public string Status { get; set; }
        public string Details { get; set; }
        public string ResponseMessage { get; set; }
        public string ExportFormat { get; set; }
        public DateTime RequestDate { get; set; }
        public DateTime? CompletionDate { get; set; }
    }
}
