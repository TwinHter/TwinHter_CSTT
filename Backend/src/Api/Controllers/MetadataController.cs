using Application.DTOs;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[AllowAnonymous]
[Route("api/[controller]")] // URL: /api/metadata
public class MetadataController(MetadataService metadataService) : ControllerBase
{
    [HttpGet("kb-solver")]
    public async Task<IActionResult> GetMetadata()
    {
        var result = await metadataService.GetSolverMetadataAsync();
        if (result == null) return NotFound();
        return Ok(result);
    }
}