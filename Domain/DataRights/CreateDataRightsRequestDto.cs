namespace PortManagement.Domain.DataRights
{
    public class CreateDataRightsRequestDto
    {
        public string RequestType { get; set; } // "Access", "Rectification", "Erasure"
        public string Details { get; set; }
        public string ExportFormat { get; set; } // "JSON" or "PDF" (for Access requests only)
    }
}
