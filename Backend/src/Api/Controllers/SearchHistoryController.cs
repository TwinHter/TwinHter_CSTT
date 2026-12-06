using Api.Extensions;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Authorize]
[Route("api/[controller]")] // URL: /api/searchhistory
public class SearchHistoryController(HistoryService historyService) : ControllerBase
{

    // GET /api/searchhistory?limit=10
    [HttpGet]
    public async Task<IActionResult> GetMySearchHistory([FromQuery] int limit = 20)
    {
        var userId = User.GetUserId();
        var history = await historyService.GetSearchHistoriesAsync(userId, limit);
        return Ok(history);
    }

    // DELETE /api/searchhistory/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteHistoryItem(int id)
    {
        var userId = User.GetUserId();
        var result = await historyService.DeleteSearchHistoryAsync(userId, id);
        if (!result)
            return NotFound("Không tìm thấy lịch sử này.");

        return NoContent();
    }
}