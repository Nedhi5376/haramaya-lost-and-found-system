using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using LostAndFound.Api.DTOs.Claims;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/claims")]
[Authorize]
public class ClaimsController : ControllerBase
{
    private readonly IClaimService _claimService;

    public ClaimsController(IClaimService claimService) => _claimService = claimService;

    [HttpPost]
    public async Task<IActionResult> SubmitClaim([FromBody] CreateClaimRequest request)
    {
        var userId = GetCurrentUserId();
        var result = await _claimService.SubmitClaimAsync(userId, request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<ClaimSubmittedResponseDto>.Ok(result, "Claim submitted successfully."));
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
