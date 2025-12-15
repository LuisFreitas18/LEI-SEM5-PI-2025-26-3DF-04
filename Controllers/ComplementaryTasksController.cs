using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.ComplementaryTasks;

namespace PortManagement.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ComplementaryTasksController : ControllerBase
    {
        private readonly ComplementaryTaskService _service;

        public ComplementaryTasksController(ComplementaryTaskService service)
        {
            _service = service;
        }

        // GET: api/ComplementaryTasks
        // Supports filters: vesselVisitId, status, startDate, endDate, impactingOperations
        [HttpGet]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<IEnumerable<ComplementaryTaskDto>>> GetAll(
            [FromQuery] Guid? vesselVisitId = null,
            [FromQuery] ComplementaryTaskStatus? status = null,
            [FromQuery] DateTime? startDate = null,
            [FromQuery] DateTime? endDate = null,
            [FromQuery] bool? impactingOperations = null,
            [FromQuery] bool includeDeleted = false)
        {
            try
            {
                List<ComplementaryTaskDto> results;

                // Filter by vessel visit
                if (vesselVisitId.HasValue)
                {
                    results = await _service.GetByVesselVisitIdAsync(vesselVisitId.Value);
                }
                // Filter by status
                else if (status.HasValue)
                {
                    results = await _service.GetByStatusAsync(status.Value);
                }
                // Filter by date range
                else if (startDate.HasValue && endDate.HasValue)
                {
                    results = await _service.GetByDateRangeAsync(startDate.Value, endDate.Value);
                }
                // Filter by impacting operations
                else if (impactingOperations.HasValue && impactingOperations.Value)
                {
                    results = await _service.GetOngoingTasksImpactingOperationsAsync();
                }
                // Get all
                else
                {
                    results = includeDeleted
                        ? await _service.GetAllIncludingDeletedAsync()
                        : await _service.GetAllAsync();
                }

                return Ok(results);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while retrieving complementary tasks.",
                    details = ex.Message
                });
            }
        }

        // GET: api/ComplementaryTasks/5
        [HttpGet("{id}")]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> GetById(Guid id)
        {
            try
            {
                var task = await _service.GetByIdAsync(new ComplementaryTaskId(id));

                if (task == null)
                    return NotFound(new { error = "Not Found", message = $"Complementary task with ID '{id}' not found." });

                return Ok(task);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while retrieving the complementary task.",
                    details = ex.Message
                });
            }
        }

        // POST: api/ComplementaryTasks
        [HttpPost]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> Create([FromBody] CreatingComplementaryTaskDto dto)
        {
            try
            {
                if (dto == null)
                    return BadRequest(new { error = "Bad Request", message = "Request body cannot be null." });

                var task = await _service.AddAsync(dto);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = task.Id },
                    task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while creating the complementary task.",
                    details = ex.Message
                });
            }
        }

        // PUT: api/ComplementaryTasks/5
        [HttpPut("{id}")]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> Update(Guid id, [FromBody] UpdateComplementaryTaskDto dto)
        {
            try
            {
                if (dto == null)
                    return BadRequest(new { error = "Bad Request", message = "Request body cannot be null." });

                var task = await _service.UpdateAsync(id, dto);

                return Ok(task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while updating the complementary task.",
                    details = ex.Message
                });
            }
        }

        // POST: api/ComplementaryTasks/5/complete
        [HttpPost("{id}/complete")]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> CompleteTask(Guid id, [FromBody] CompleteTaskDto dto)
        {
            try
            {
                if (dto == null || !dto.EndTime.HasValue)
                    return BadRequest(new { error = "Bad Request", message = "End time is required to complete a task." });

                var task = await _service.CompleteTaskAsync(id, dto.EndTime.Value);

                return Ok(task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = "Invalid Operation", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while completing the task.",
                    details = ex.Message
                });
            }
        }

        // POST: api/ComplementaryTasks/5/cancel
        [HttpPost("{id}/cancel")]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> CancelTask(Guid id)
        {
            try
            {
                var task = await _service.CancelTaskAsync(id);

                return Ok(task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = "Invalid Operation", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while cancelling the task.",
                    details = ex.Message
                });
            }
        }

        // DELETE: api/ComplementaryTasks/5 (Soft Delete)
        [HttpDelete("{id}")]
        [Authorize(Roles = "LogisticsOperator,PortAuthorityOfficer,Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> SoftDelete(Guid id)
        {
            try
            {
                var task = await _service.SoftDeleteAsync(new ComplementaryTaskId(id));

                return Ok(task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while deleting the task.",
                    details = ex.Message
                });
            }
        }

        // DELETE: api/ComplementaryTasks/5/hard (Hard Delete)
        [HttpDelete("{id}/hard")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> HardDelete(Guid id)
        {
            try
            {
                var task = await _service.HardDeleteAsync(new ComplementaryTaskId(id));

                return Ok(task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while hard deleting the task.",
                    details = ex.Message
                });
            }
        }

        // POST: api/ComplementaryTasks/5/restore
        [HttpPost("{id}/restore")]
        [Authorize(Roles = "Administrator")]
        public async Task<ActionResult<ComplementaryTaskDto>> Restore(Guid id)
        {
            try
            {
                var task = await _service.RestoreAsync(id);

                return Ok(task);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { error = "Validation Error", message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred while restoring the task.",
                    details = ex.Message
                });
            }
        }
    }

    // Helper DTO for completing tasks
    public class CompleteTaskDto
    {
        public DateTime? EndTime { get; set; }
    }
}
