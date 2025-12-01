namespace OEM.Domain.Incidents
{
    /// <summary>
    /// Severity level of an incident
    /// </summary>
    public enum IncidentSeverity
    {
        /// <summary>
        /// Low severity - minor impact
        /// </summary>
        Low,
        
        /// <summary>
        /// Medium severity - moderate impact
        /// </summary>
        Medium,
        
        /// <summary>
        /// High severity - significant impact
        /// </summary>
        High,
        
        /// <summary>
        /// Critical severity - major impact requiring immediate action
        /// </summary>
        Critical
    }
}
