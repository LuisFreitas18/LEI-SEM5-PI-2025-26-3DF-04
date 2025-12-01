namespace OEM.Domain.ComplementaryTasks
{
    /// <summary>
    /// Category of complementary task
    /// </summary>
    public enum TaskCategory
    {
        /// <summary>
        /// Safety-related task (inspections, safety checks)
        /// </summary>
        Safety,
        
        /// <summary>
        /// Environmental task (waste disposal, pollution control)
        /// </summary>
        Environmental,
        
        /// <summary>
        /// Administrative task (documentation, customs, clearance)
        /// </summary>
        Administrative,
        
        /// <summary>
        /// Maintenance task (equipment maintenance, repairs)
        /// </summary>
        Maintenance,
        
        /// <summary>
        /// Quality control task (inspections, verification)
        /// </summary>
        QualityControl,
        
        /// <summary>
        /// Security task (security checks, access control)
        /// </summary>
        Security,
        
        /// <summary>
        /// Other type of task
        /// </summary>
        Other
    }
}
