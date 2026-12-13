using Api.Extensions;
using Application.DTOs;
using Application.Exceptions;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ChecklistController(ChecklistService checklistService) : ControllerBase
{

    // GET /api/checklist
    [HttpGet]
    public async Task<IActionResult> GetMyChecklist()
    {
        var userId = User.GetUserId();
        var checklist = await checklistService.GetChecklistAsync(userId);
        return Ok(checklist);
    }

    // POST /api/checklist
    [HttpPost]
    public async Task<IActionResult> AddToChecklist([FromBody] CreateChecklistDto createDto)
    {
        var userId = User.GetUserId();
        try
        {
            var newChecklistItem = await checklistService.CreateChecklistAsync(userId, createDto);
            // Trả về 201 Created
            return CreatedAtAction(nameof(GetChecklistById), new { id = newChecklistItem.Id }, newChecklistItem);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { code = ex.Message, message = ex.Message });
        }
        catch (ConflictException ex)
        {
            return Conflict(new { code = ex.Message, message = ex.Message });
        }
    }

    // GET /api/checklist/5
    [HttpGet("{id}")]
    public async Task<IActionResult> GetChecklistById(int id)
    {
        var userId = User.GetUserId();
        var item = await checklistService.GetChecklistByIdAsync(userId, id);
        if (item == null)
            return NotFound();
        return Ok(item);
    }

    // PUT /api/checklist/5
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateChecklistStatus(int id, [FromBody] UpdateChecklistDto updateDto)
    {
        var userId = User.GetUserId();
        var updatedItem = await checklistService.UpdateChecklistAsync(userId, id, updateDto);
        if (updatedItem == null)
            return NotFound("Không tìm thấy checklist item.");

        return Ok(updatedItem);
    }

    // DELETE /api/checklist/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveFromChecklist(int id)
    {
        var userId = User.GetUserId();
        var result = await checklistService.DeleteChecklistAsync(userId, id);
        if (!result) return NotFound("Không tìm thấy checklist item.");

        return NoContent();
    }
}