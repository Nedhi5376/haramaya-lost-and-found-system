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

    [HttpGet("found-items/{id:int}/suggested-matches")]
    public async Task<IActionResult> GetSuggestedMatches(int id)
    {
        var matches = await _officerService.GetSuggestedMatchesAsync(id);
        return Ok(ApiResponse<List<SuggestedMatchDto>>.Ok(matches, "Suggested matches retrieved."));
    }

    [HttpPost("matches")]
    public async Task<IActionResult> ConfirmMatch([FromBody] ConfirmMatchRequest request)
    {
        var officerUserId = GetCurrentUserId();
        var result = await _officerService.ConfirmMatchAsync(officerUserId, request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<MatchResponseDto>.Ok(result, "Match confirmed successfully."));
    }

    [HttpGet("claims/pending")]
    public async Task<IActionResult> GetPendingClaims()
    {
        var claims = await _officerService.GetPendingClaimsAsync();
        return Ok(ApiResponse<List<PendingClaimReviewDto>>.Ok(claims, "Pending claims retrieved."));
    }

    [HttpPatch("claims/{id:int}/approve")]
    public async Task<IActionResult> ApproveClaim(int id)
    {
        var officerUserId = GetCurrentUserId();
        var result = await _officerService.ApproveClaimAsync(id, officerUserId);
        return Ok(ApiResponse<ApproveClaimResponseDto>.Ok(result, "Claim approved and other pending claims rejected."));
    }

    [HttpPatch("claims/{id:int}/reject")]
    public async Task<IActionResult> RejectClaim(int id, [FromBody] RejectClaimRequest request)
    {
        var officerUserId = GetCurrentUserId();
        var result = await _officerService.RejectClaimAsync(id, officerUserId, request);
        return Ok(ApiResponse<RejectClaimResponseDto>.Ok(result, "Claim rejected."));
    }

    [HttpPost("handovers")]
    public async Task<IActionResult> RecordHandover([FromBody] RecordHandoverRequest request)
    {
        var officerUserId = GetCurrentUserId();
        var result = await _officerService.RecordHandoverAsync(officerUserId, request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<HandoverResponseDto>.Ok(result, "Item handover recorded successfully."));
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
