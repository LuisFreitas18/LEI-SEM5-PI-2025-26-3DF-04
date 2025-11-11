using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.StorageAreas;

namespace PortManagement.Controllers.StorageAreas
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "PortAuthorityOfficer,Administrator")] 
    public class StorageAreasController : ControllerBase
    {
        private readonly StorageAreaService _service;

        public StorageAreasController(StorageAreaService service)
        {
            _service = service;
        }

        // GET: api/StorageAreas
        // Suporta filtros opcionais via query string (ex: ?areaId=StorageAreaID)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<StorageAreaDto>>> GetAll(
            [FromQuery] string areaId = null)
        {
            if (string.IsNullOrEmpty(areaId))
            {
                return await _service.GetAllAsync();
            }

            var results = await _service.SearchAsync(areaId);
            return Ok(results);
        }


        // GET: api/StorageAreas/5
        [HttpGet("{id}")]
        public async Task<ActionResult<StorageAreaDto>> GetGetById(Guid id)
        {
            var cat = await _service.GetByIdAsync(new StorageAreaId(id));

            if (cat == null)
            {
                return NotFound(new
                {
                    error = "StorageArea not found",
                    message = $"No storage area found with ID: {id}"
                });
            }

            return cat;
        }

        // POST: api/StorageAreas/with-no-docks
        // Creates a new StorageArea, by default assigns no Docks. The user can/must assign them later.
        [HttpPost("with-no-docks")]
        public async Task<ActionResult<StorageAreaDto>> CreateWithNoDocks(CreatingStorageAreaDto dto)
        {
            try
            {
                var cat = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetGetById), new { id = cat.Id }, cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "BusinessRule violation occurred."
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred.",
                    details = ex.Message
                });
            }
        }

        // POST: api/StorageAreas/with-all-docks
        // Creates a new StorageArea, by default assigns all Docks automatically
        [HttpPost("with-all-docks")]
        public async Task<ActionResult<StorageAreaDto>> CreateWithAllDocks(CreatingStorageAreaDto dto)
        {
            try
            {
                var cat = await _service.AddWithAllDocksAsync(dto);
                return CreatedAtAction(nameof(GetGetById), new { id = cat.Id }, cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "BusinessRule violation occurred."
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred.",
                    details = ex.Message
                });
            }
        }

        // POST: api/StorageAreas
        // Creates a new StorageArea, assigns the Docks whose IDs are provided in the request body
        [HttpPost]
        public async Task<ActionResult<StorageAreaDto>> Create(CreatingStorageAreaWithDocksDto dto)
        {
            try
            {
                var cat = await _service.AddWithDocksAsync(dto);
                return CreatedAtAction(nameof(GetGetById), new { id = cat.Id }, cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "BusinessRule violation occurred."
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Server Error",
                    message = "An unexpected error occurred.",
                    details = ex.Message
                });
            }
        }


        // PUT: api/StorageAreas/5
        [HttpPut("{id}")]
        public async Task<ActionResult<StorageAreaDto>> Update(Guid id, CreatingStorageAreaWithDocksDto dto)
        {
            try
            {
                var cat = await _service.UpdateAsync(id, dto);

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "StorageArea not found",
                        message = $"No storage area found with ID: {id}"
                    });
                }
                return Ok(cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message,
                    details = "BusinessRule violation occurred."
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
        }

        // DELETE: api/StorageAreas/5
        [HttpDelete("{id}")]
        public async Task<ActionResult<StorageAreaDto>> Delete(Guid id)
        {
            try
            {
                var cat = await _service.DeleteAsync(new StorageAreaId(id));

                if (cat == null)
                {
                    return NotFound(new
                    {
                        error = "StorageArea not found",
                        message = $"No storage area found with ID: {id}"
                    });
                }

                return Ok(cat);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return NotFound(new
                {
                    error = "Invalid Data",
                    message = ex.Message
                });
            }
        }
    }
}