using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Vessels.VesselVisits;

namespace PortManagement.Domain.ComplementaryTasks
{
    public class ComplementaryTaskService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IComplementaryTaskRepository _repo;
        private readonly IVesselVisitRepository _vesselVisitRepo;

        public ComplementaryTaskService(
            IUnitOfWork unitOfWork,
            IComplementaryTaskRepository repo,
            IVesselVisitRepository vesselVisitRepo)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _vesselVisitRepo = vesselVisitRepo;
        }

        public async Task<List<ComplementaryTaskDto>> GetAllAsync()
        {
            var list = await _repo.GetAllAsync();
            return MapToDtoList(list);
        }

        public async Task<List<ComplementaryTaskDto>> GetAllIncludingDeletedAsync()
        {
            var list = await _repo.GetAllIncludingDeletedAsync();
            return MapToDtoList(list);
        }

        public async Task<ComplementaryTaskDto> GetByIdAsync(ComplementaryTaskId id)
        {
            var task = await _repo.GetByIdIncludingDeletedAsync(id);
            return task == null ? null : MapToDto(task);
        }

        public async Task<List<ComplementaryTaskDto>> GetByVesselVisitIdAsync(Guid vesselVisitId)
        {
            var tasks = await _repo.GetByVesselVisitIdAsync(vesselVisitId);
            return MapToDtoList(tasks);
        }

        public async Task<List<ComplementaryTaskDto>> GetByStatusAsync(ComplementaryTaskStatus status)
        {
            var tasks = await _repo.GetByStatusAsync(status);
            return MapToDtoList(tasks);
        }

        public async Task<List<ComplementaryTaskDto>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            var tasks = await _repo.GetByDateRangeAsync(startDate, endDate);
            return MapToDtoList(tasks);
        }

        public async Task<List<ComplementaryTaskDto>> GetOngoingTasksImpactingOperationsAsync()
        {
            var tasks = await _repo.GetOngoingTasksImpactingOperationsAsync();
            return MapToDtoList(tasks);
        }

        public async Task<ComplementaryTaskDto> AddAsync(CreatingComplementaryTaskDto dto)
        {
            // Verify Task ID uniqueness
            if (await _repo.ExistsWithTaskIdAsync(dto.TaskId))
                throw new BusinessRuleValidationException($"A complementary task with Task ID '{dto.TaskId}' already exists.");

            // Verify vessel visit exists
            var vesselVisit = await _vesselVisitRepo.GetByIdAsync(new VesselVisitId(dto.VesselVisitId));
            if (vesselVisit == null)
                throw new BusinessRuleValidationException($"Vessel visit with ID '{dto.VesselVisitId}' does not exist.");

            // Create task category
            var category = new TaskCategory(dto.CategoryName, dto.CategoryDescription);

            // Create complementary task
            var task = new ComplementaryTask(
                dto.TaskId,
                category,
                dto.ResponsibleTeam,
                dto.StartTime,
                dto.SuspendsCargoOperations,
                new VesselVisitId(dto.VesselVisitId),
                dto.EndTime);

            // Assign vessel visit navigation property
            task.AssignVesselVisit(vesselVisit);

            await _repo.AddAsync(task);
            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        public async Task<ComplementaryTaskDto> UpdateAsync(Guid id, UpdateComplementaryTaskDto dto)
        {
            var task = await _repo.GetByIdAsync(new ComplementaryTaskId(id));

            if (task == null)
                throw new BusinessRuleValidationException($"Complementary task with ID '{id}' not found.");

            if (task.IsDeleted)
                throw new BusinessRuleValidationException("Cannot update a deleted task.");

            // Update category if provided
            if (!string.IsNullOrWhiteSpace(dto.CategoryName))
            {
                var category = new TaskCategory(dto.CategoryName, dto.CategoryDescription);
                task.UpdateCategory(category);
            }

            // Update responsible team if provided
            if (!string.IsNullOrWhiteSpace(dto.ResponsibleTeam))
            {
                task.UpdateResponsibleTeam(dto.ResponsibleTeam);
            }

            // Update start time if provided
            if (dto.StartTime.HasValue)
            {
                task.UpdateStartTime(dto.StartTime.Value);
            }

            // Update end time if provided
            if (dto.EndTime.HasValue)
            {
                task.UpdateEndTime(dto.EndTime);
            }

            // Update suspends cargo operations if provided
            if (dto.SuspendsCargoOperations.HasValue)
            {
                task.UpdateSuspendsCargoOperations(dto.SuspendsCargoOperations.Value);
            }

            // Update status if provided
            if (dto.Status.HasValue)
            {
                if (dto.Status.Value == ComplementaryTaskStatus.Completed && dto.EndTime.HasValue)
                {
                    task.CompleteTask(dto.EndTime.Value);
                }
                else if (dto.Status.Value == ComplementaryTaskStatus.Cancelled)
                {
                    task.CancelTask();
                }
            }

            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        public async Task<ComplementaryTaskDto> CompleteTaskAsync(Guid id, DateTime endTime)
        {
            var task = await _repo.GetByIdAsync(new ComplementaryTaskId(id));

            if (task == null)
                throw new BusinessRuleValidationException($"Complementary task with ID '{id}' not found.");

            if (task.IsDeleted)
                throw new BusinessRuleValidationException("Cannot complete a deleted task.");

            task.CompleteTask(endTime);

            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        public async Task<ComplementaryTaskDto> CancelTaskAsync(Guid id)
        {
            var task = await _repo.GetByIdAsync(new ComplementaryTaskId(id));

            if (task == null)
                throw new BusinessRuleValidationException($"Complementary task with ID '{id}' not found.");

            if (task.IsDeleted)
                throw new BusinessRuleValidationException("Cannot cancel a deleted task.");

            task.CancelTask();

            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        public async Task<ComplementaryTaskDto> SoftDeleteAsync(ComplementaryTaskId id)
        {
            var task = await _repo.GetByIdAsync(id);

            if (task == null)
                throw new BusinessRuleValidationException($"Complementary task with ID '{id.AsGuid()}' not found.");

            if (task.IsDeleted)
                throw new BusinessRuleValidationException("Task is already deleted.");

            task.MarkAsDeleted();

            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        public async Task<ComplementaryTaskDto> HardDeleteAsync(ComplementaryTaskId id)
        {
            var task = await _repo.GetByIdAsync(id);

            if (task == null)
                throw new BusinessRuleValidationException($"Complementary task with ID '{id.AsGuid()}' not found.");

            _repo.Remove(task);
            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        public async Task<ComplementaryTaskDto> RestoreAsync(Guid id)
        {
            var task = await _repo.GetByIdIncludingDeletedAsync(new ComplementaryTaskId(id));

            if (task == null)
                throw new BusinessRuleValidationException($"Complementary task with ID '{id}' not found.");

            if (!task.IsDeleted)
                throw new BusinessRuleValidationException("Task is not deleted.");

            task.Restore();

            await _unitOfWork.CommitAsync();

            return MapToDto(task);
        }

        // Mapping methods
        private ComplementaryTaskDto MapToDto(ComplementaryTask task)
        {
            return new ComplementaryTaskDto
            {
                Id = task.Id.AsGuid(),
                TaskId = task.TaskId,
                Category = task.Category,
                ResponsibleTeam = task.ResponsibleTeam,
                StartTime = task.StartTime,
                EndTime = task.EndTime,
                Status = task.Status,
                SuspendsCargoOperations = task.SuspendsCargoOperations,
                VesselVisitId = task.VesselVisitId.AsGuid(),
                VesselVisit = task.VesselVisit,
                CreatedAt = task.CreatedAt,
                UpdatedAt = task.UpdatedAt,
                IsDeleted = task.IsDeleted,
                DeletedAt = task.DeletedAt
            };
        }

        private List<ComplementaryTaskDto> MapToDtoList(List<ComplementaryTask> tasks)
        {
            return tasks.Select(t => MapToDto(t)).ToList();
        }
    }
}
