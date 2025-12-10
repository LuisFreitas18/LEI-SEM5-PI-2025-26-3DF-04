using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using OEM.Domain.OperationPlans;

namespace OEM.Infrastructure.OperationPlans
{
    public class OperationPlanRepository : IOperationPlanRepository
    {
        private readonly OemDbContext _context;

        public OperationPlanRepository(OemDbContext context)
        {
            _context = context;
        }

        public async Task<OperationPlan> GetByIdAsync(OperationPlanId id)
        {
            return await _context.OperationPlans
                .FirstOrDefaultAsync(op => op.Id == id);
        }

        public async Task<IEnumerable<OperationPlan>> GetAllAsync()
        {
            return await _context.OperationPlans
                .OrderByDescending(op => op.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<OperationPlan>> GetByVesselVisitIdAsync(string vesselVisitId)
        {
            return await _context.OperationPlans
                .Where(op => op.VesselVisitId == vesselVisitId)
                .ToListAsync();
        }

        public async Task<IEnumerable<OperationPlan>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.OperationPlans
                .Where(op => op.PlannedArrival >= startDate && op.PlannedArrival < endDate)
                .OrderBy(op => op.PlannedArrival)
                .ToListAsync();
        }

        public async Task<OperationPlan> AddAsync(OperationPlan operationPlan)
        {
            await _context.OperationPlans.AddAsync(operationPlan);
            await _context.SaveChangesAsync();
            return operationPlan;
        }

        public async Task UpdateAsync(OperationPlan operationPlan)
        {
            _context.OperationPlans.Update(operationPlan);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(OperationPlanId id)
        {
            var operationPlan = await GetByIdAsync(id);
            if (operationPlan != null)
            {
                _context.OperationPlans.Remove(operationPlan);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<bool> ExistsForVesselVisitAsync(string vesselVisitId)
        {
            return await _context.OperationPlans
                .AnyAsync(op => op.VesselVisitId == vesselVisitId);
        }
    }
}
