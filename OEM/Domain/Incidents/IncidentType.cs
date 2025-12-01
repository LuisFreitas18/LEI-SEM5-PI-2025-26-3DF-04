namespace OEM.Domain.Incidents
{
    /// <summary>
    /// Type of incident that occurred during vessel visit execution
    /// </summary>
    public enum IncidentType
    {
        /// <summary>
        /// Delay in schedule
        /// </summary>
        Delay,
        
        /// <summary>
        /// Equipment malfunction or failure
        /// </summary>
        EquipmentFailure,
        
        /// <summary>
        /// Weather-related incident
        /// </summary>
        Weather,
        
        /// <summary>
        /// Safety incident
        /// </summary>
        Safety,
        
        /// <summary>
        /// Security incident
        /// </summary>
        Security,
        
        /// <summary>
        /// Environmental incident
        /// </summary>
        Environmental,
        
        /// <summary>
        /// Administrative or documentation issue
        /// </summary>
        Administrative,
        
        /// <summary>
        /// Other type of incident
        /// </summary>
        Other
    }
}
