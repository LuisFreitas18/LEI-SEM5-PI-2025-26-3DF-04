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
            [FromQuery] string location = null)
        {
            if (string.IsNullOrEmpty(name) && string.IsNullOrEmpty(location))
            {
                return await _service.GetAllAsync();
            }

            var results = await _service.SearchAsync(name, location);
            return Ok(results);
        }

        // GET: api/Docks/5
        [HttpGet("{id}")]
        public async Task<ActionResult<DockDto>> GetById(Guid id)
        {
            var dock = await _service.GetByIdAsync(new DockId(id));

            if (dock == null)
            {
                return NotFound();
            }

            return dock;
        }

        // POST: api/Docks
        [HttpPost]
        public async Task<ActionResult<DockDto>> Create(CreatingDockDto dto)
        {
            var dock = await _service.AddAsync(dto);

            return CreatedAtAction(nameof(GetById), new { id = dock.Id }, dock);
        }

        // PUT: api/Docks/5
        [HttpPut("{id}")]
        public async Task<ActionResult<DockDto>> Update(Guid id, DockDto dto)
        {
            if (id != dto.Id)
            {
                return BadRequest();
            }

            try
            {
                var dock = await _service.UpdateAsync(dto);

                if (dock == null)
                {
                    return NotFound();
                }
                return Ok(dock);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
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
                    return NotFound();
                }

                return Ok(dock);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }
}