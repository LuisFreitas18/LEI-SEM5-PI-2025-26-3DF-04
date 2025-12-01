namespace OEM.Domain.VesselVisitExecutions
{
    /// <summary>
    /// Status of vessel visit execution
    /// </summary>
    public enum ExecutionStatus
    {
        /// <summary>
        /// Execution is scheduled but not yet started
        /// </summary>
        Pending,
        
        /// <summary>
        /// Execution is currently in progress
        /// </summary>
        InProgress,
        
        /// <summary>
        /// Execution has been completed successfully
        /// </summary>
        Completed,
        
        /// <summary>
        /// Execution is delayed from planned schedule
        /// </summary>
        Delayed,
        
        /// <summary>
        /// Execution has been cancelled
        /// </summary>
        Cancelled
    }
}
