using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.FoundItems;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/found-items")]
[Authorize]
public class FoundItemsController : ControllerBase
{
    private readonly IFoundItemService _foundItemService;

    public FoundItemsController(IFoundItemService foundItemService)
        => _foundItemService = foundItemService;

    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] FoundItemSearchQuery query)
    {
        var result = await _foundItemService.SearchAvailableAsync(query);
        return Ok(ApiResponse<PagedResult<PublicFoundItemDto>>.Ok(result, "Found items retrieved."));
    }
}
