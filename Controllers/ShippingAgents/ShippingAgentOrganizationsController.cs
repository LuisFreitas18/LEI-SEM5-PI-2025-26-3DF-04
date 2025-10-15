using Microsoft.AspNetCore.Mvc;
using PortManagement.Domain.ShippingAgents.ShippingAgentOrganizations;
using PortManagement.Domain.Shared;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using PortManagement.Domain.ShippingAgents.Representatives;


namespace PortManagement.Controllers.ShippingAgents
{
[Route("api/[controller]")]
[ApiController]
public class ShippingAgentOrganizationsController : ControllerBase
{
private readonly ShippingAgentOrganizationService _service;


public ShippingAgentOrganizationsController(ShippingAgentOrganizationService service)
{
_service = service;
}

[HttpGet]
public async Task<ActionResult<IEnumerable<ShippingAgentOrganizationDto>>> GetAll(
    [FromQuery] string legalName = null,
    [FromQuery] string alternativeName = null,
    [FromQuery] string taxNumber = null)
{
    if (string.IsNullOrWhiteSpace(legalName) && 
        string.IsNullOrWhiteSpace(alternativeName) && 
        string.IsNullOrWhiteSpace(taxNumber))
    {
        var allOrganizations = await _service.GetAllAsync();
        return Ok(allOrganizations);
    }

    var filteredOrganizations = await _service.SearchAsync(legalName, alternativeName, taxNumber);
    return Ok(filteredOrganizations);
}
// POST: api/ShippingAgentOrganizations
[HttpPost]
public async Task<ActionResult<ShippingAgentOrganizationDto>> Create([FromBody] CreatingShippingAgentOrganizationDto dto)
{
try
{
var result = await _service.CreateOrganizationAsync(dto);
return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
}
catch (BusinessRuleValidationException ex)
{
return BadRequest(new { error = "Validation Error", message = ex.Message });
}
catch (ArgumentException ex)
{
return BadRequest(new { error = "Invalid Data", message = ex.Message });
}
catch (Exception ex)
{
return StatusCode(500, new { error = "Server Error", message = ex.Message });
}
}


// GET: api/ShippingAgentOrganizations/{id}
[HttpGet("{id}")]
public async Task<ActionResult<ShippingAgentOrganizationDto>> GetById(Guid id)
{
var org = await _service.GetByIdAsync(new ShippingAgentOrganizationId(id));
if (org == null)
{
return NotFound(new { error = "Not Found", message = $"Organization with ID {id} not found." });
}


return Ok(org);
}


// POST: api/ShippingAgentOrganizations/{id}/representatives
[HttpPost("{id}/representatives")]
public async Task<IActionResult> AddRepresentative(Guid id, [FromBody] CreatingShippingAgentRepresentativeDto repDto)
{
try
{
await _service.AddRepresentativeAsync(new ShippingAgentOrganizationId(id), repDto);
return NoContent();
}
catch (BusinessRuleValidationException ex)
{
return BadRequest(new { error = "Validation Error", message = ex.Message });
}
catch (ArgumentException ex)
{
return BadRequest(new { error = "Invalid Data", message = ex.Message });
}
catch (Exception ex)
{
return StatusCode(500, new { error = "Server Error", message = ex.Message });
}
}
}
}