using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PortManagement.Domain.ComplementaryTasks;
using PortManagement.Infrastructure.Shared;

namespace PortManagement.Infrastructure.ComplementaryTasks
{
    public class ComplementaryTaskRepository : BaseRepository<ComplementaryTask, ComplementaryTaskId>, IComplementaryTaskRepository
    {
        private readonly PortManagementDbContext _context;

        public ComplementaryTaskRepository(PortManagementDbContext context) : base(context.ComplementaryTasks)
        {
            _context = context;
        }

        public new async Task<ComplementaryTask> GetByIdAsync(ComplementaryTaskId id)
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .FirstOrDefaultAsync(ct => ct.Id == id && !ct.IsDeleted);
        }

        public new async Task<List<ComplementaryTask>> GetAllAsync()
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .Where(ct => !ct.IsDeleted)
                .ToListAsync();
        }

        public async Task<bool> ExistsWithTaskIdAsync(string taskId)
        {
            if (string.IsNullOrWhiteSpace(taskId))
                return false;

            return await _context.ComplementaryTasks.AnyAsync(ct => ct.TaskId == taskId);
        }

        public async Task<ComplementaryTask> GetByTaskIdAsync(string taskId)
        {
            if (string.IsNullOrWhiteSpace(taskId))
                return null;

            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .FirstOrDefaultAsync(ct => ct.TaskId == taskId && !ct.IsDeleted);
        }

        public async Task<List<ComplementaryTask>> GetByVesselVisitIdAsync(Guid vesselVisitId)
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .Where(ct => ct.VesselVisitId.AsGuid() == vesselVisitId && !ct.IsDeleted)
                .ToListAsync();
        }

        public async Task<List<ComplementaryTask>> GetByStatusAsync(ComplementaryTaskStatus status)
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .Where(ct => ct.Status == status && !ct.IsDeleted)
                .ToListAsync();
        }

        public async Task<List<ComplementaryTask>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .Where(ct => ct.StartTime >= startDate && ct.StartTime <= endDate && !ct.IsDeleted)
                .ToListAsync();
        }

        public async Task<List<ComplementaryTask>> GetOngoingTasksImpactingOperationsAsync()
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .Where(ct => ct.Status == ComplementaryTaskStatus.Ongoing && ct.SuspendsCargoOperations && !ct.IsDeleted)
                .ToListAsync();
        }

        public async Task<List<ComplementaryTask>> GetAllIncludingDeletedAsync()
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .ToListAsync();
        }

        public async Task<ComplementaryTask> GetByIdIncludingDeletedAsync(ComplementaryTaskId id)
        {
            return await _context.ComplementaryTasks
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Vessel)
                .Include(ct => ct.VesselVisit)
                    .ThenInclude(vv => vv.Dock)
                .FirstOrDefaultAsync(ct => ct.Id == id);
        }
    }
}
