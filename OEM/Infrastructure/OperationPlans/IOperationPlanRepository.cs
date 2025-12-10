using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using OEM.Domain.OperationPlans;

namespace OEM.Infrastructure.OperationPlans
{
    public interface IOperationPlanRepository
    {
        Task<OperationPlan> GetByIdAsync(OperationPlanId id);
        Task<IEnumerable<OperationPlan>> GetAllAsync();
        Task<IEnumerable<OperationPlan>> GetByVesselVisitIdAsync(string vesselVisitId);
        Task<IEnumerable<OperationPlan>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<OperationPlan> AddAsync(OperationPlan operationPlan);
        Task UpdateAsync(OperationPlan operationPlan);
        Task DeleteAsync(OperationPlanId id);
        Task<bool> ExistsForVesselVisitAsync(string vesselVisitId);
    }
}
