namespace OEM.Domain.ComplementaryTasks
{
    /// <summary>
    /// Status of a complementary task
    /// </summary>
    public enum TaskStatus
    {
        /// <summary>
        /// Task has been created but not started
        /// </summary>
        Pending,
        
        /// <summary>
        /// Task is currently being performed
        /// </summary>
        InProgress,
        
        /// <summary>
        /// Task has been completed
        /// </summary>
        Completed,
        
        /// <summary>
        /// Task has been cancelled
        /// </summary>
        Cancelled
    }
}
