using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.Officer;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/officer")]
[Authorize(Roles = "Lost & Found Officer")]
public class OfficerController : ControllerBase
{
    private readonly IOfficerService _officerService;

    public OfficerController(IOfficerService officerService) => _officerService = officerService;

    [HttpGet("found-items/pending")]
    public async Task<IActionResult> GetPendingFoundItems()
    {
        var items = await _officerService.GetPendingFoundItemsAsync();
        return Ok(ApiResponse<List<PendingFoundItemDto>>.Ok(items, "Pending found items retrieved."));
    }

    [HttpPatch("found-items/{id:int}/verify")]
    public async Task<IActionResult> VerifyFoundItem(int id, [FromBody] VerifyFoundItemRequest request)
    {
        var officerUserId = GetCurrentUserId();
        var result = await _officerService.VerifyFoundItemAsync(id, officerUserId, request);
        return Ok(ApiResponse<VerifyFoundItemResponseDto>.Ok(result, "Found item verified and published."));
    }

    [HttpPatch("found-items/{id:int}/reject")]
    public async Task<IActionResult> RejectFoundItem(int id, [FromBody] RejectFoundItemRequest request)
    {
        var officerUserId = GetCurrentUserId();
        var result = await _officerService.RejectFoundItemAsync(id, officerUserId, request);
        return Ok(ApiResponse<RejectFoundItemResponseDto>.Ok(result, "Found item rejected."));
    }

    private int GetCurrentUserId()
    {
        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
               ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(sub, out var userId))
            throw new AppException("Invalid user token.", StatusCodes.Status401Unauthorized);
        return userId;
    }
}
