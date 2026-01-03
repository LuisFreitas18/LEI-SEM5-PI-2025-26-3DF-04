namespace PortManagement.Domain.DataRights
{
    public enum DataRightsRequestStatus
    {
        Pending,    // Request submitted, awaiting processing
        InReview,   // Being reviewed by administrator
        Completed,  // Request fulfilled
        Rejected    // Request rejected (with reason)
    }
}
