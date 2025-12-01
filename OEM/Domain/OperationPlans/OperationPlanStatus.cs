namespace OEM.Domain.OperationPlans
{
    /// <summary>
    /// Status of an Operation Plan
    /// </summary>
    public enum OperationPlanStatus
    {
        Draft = 0,
        Approved = 1,
        InExecution = 2,
        Completed = 3,
        Cancelled = 4
    }
}
