using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using PortManagement.Domain.Shared;
using PortManagement.Domain.Docks;

namespace PortManagement.Controllers.Docks
{
    [Route("api/[controller]")]
    [ApiController]
    public class DocksController : ControllerBase
    {
        private readonly DockService _service;

        public DocksController(DockService service)
        {
            _service = service;
        }

        // GET: api/Docks
        // Suporta filtros opcionais via query string (ex: ?name=porto&location=leste)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DockDto>>> GetAll(
            [FromQuery] string name = null,
            [FromQuery] string location = null,
            [FromQuery] string vesselTypeName = null)
        {
            if (string.IsNullOrEmpty(name) && string.IsNullOrEmpty(location) && string.IsNullOrEmpty(vesselTypeName))
            {
                return await _service.GetAllAsync();
            }

            var results = await _service.SearchAsync(name, location, vesselTypeName);
            return Ok(results);
        }

        // GET: api/Docks/5
        [HttpGet("{id}")]
        public async Task<ActionResult<DockDto>> GetById(Guid id)
        {
            var dock = await _service.GetByIdAsync(new DockId(id));

            if (dock == null)
            {
                return NotFound(new
                {
                    error = "Dock not found",
                    message = $"No dock found with ID: {id}"
                });
            }

            return dock;
        }

        // POST: api/Docks
        [HttpPost]
        public async Task<ActionResult<DockDto>> Create(CreatingDockDto dto)
        {
            try
            {
                var dock = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = dock.Id }, dock);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message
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

        // PUT: api/Docks/5
        [HttpPut("{id}")]
        public async Task<ActionResult<DockDto>> Update(Guid id, DockDto dto)
        {
            if (id != dto.Id)
            {
                return BadRequest(new
                {
                    error = "ID Mismatch",
                    message = "The ID in the URL does not match the ID in the request body"
                });
            }

            try
            {
                var dock = await _service.UpdateAsync(dto);

                if (dock == null)
                {
                    return NotFound(new
                    {
                        error = "Dock not found",
                        message = $"No dock found with ID: {id}"
                    });
                }
                return Ok(dock);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new
                {
                    error = "Validation Error",
                    message = ex.Message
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

        // DELETE: api/Docks/5/hard
        [HttpDelete("{id}/hard")]
        public async Task<ActionResult<DockDto>> HardDelete(Guid id)
        {
            try
            {
                var dock = await _service.DeleteAsync(new DockId(id));

                if (dock == null)
                {
                    return NotFound(
                        new
                        {
                            error = "Dock not found",
                            message = $"No dock found with ID: {id}"
                        }
                    );
                }

                return Ok(dock);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpGet("{id}/port-view")]
        public async Task<ActionResult<DockPortViewDto>> GetDockPortView(Guid id)
        {
            try
            {
                var dockPortView = await _service.GetDockPortViewAsync(new DockId(id));
                
                if (dockPortView == null)
                {
                    return NotFound(new
                    {
                        error = "Dock not found",
                        message = $"No dock found with ID: {id}"
                    });
                }
                
                return Ok(dockPortView);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Internal Server Error",
                    message = ex.Message
                });
            }
        }

        [HttpGet("port-view")]
        public async Task<ActionResult<List<DockPortViewDto>>> GetAllDocksPortView()
        {
            try
            {
                var dockPortViews = await _service.GetAllDocksPortViewAsync();
                return Ok(dockPortViews);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    error = "Internal Server Error",
                    message = ex.Message
                });
            }
        }
    }
}