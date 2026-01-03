namespace PortManagement.Domain.DataRights
{
    public enum DataRightsRequestType
    {
        Access,        // Right to access personal data (GDPR Article 15)
        Rectification, // Right to rectification (GDPR Article 16)
        Erasure       // Right to erasure / "Right to be Forgotten" (GDPR Article 17)
    }
}
