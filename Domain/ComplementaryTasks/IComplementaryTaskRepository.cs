using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;

namespace PortManagement.Domain.ComplementaryTasks
{
    public interface IComplementaryTaskRepository : IRepository<ComplementaryTask, ComplementaryTaskId>
    {
        Task<bool> ExistsWithTaskIdAsync(string taskId);
        Task<ComplementaryTask> GetByTaskIdAsync(string taskId);
        Task<List<ComplementaryTask>> GetByVesselVisitIdAsync(Guid vesselVisitId);
        Task<List<ComplementaryTask>> GetByStatusAsync(ComplementaryTaskStatus status);
        Task<List<ComplementaryTask>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<List<ComplementaryTask>> GetOngoingTasksImpactingOperationsAsync();
        
        // Soft Delete
        Task<List<ComplementaryTask>> GetAllIncludingDeletedAsync();
        Task<ComplementaryTask> GetByIdIncludingDeletedAsync(ComplementaryTaskId id);
    }
}
