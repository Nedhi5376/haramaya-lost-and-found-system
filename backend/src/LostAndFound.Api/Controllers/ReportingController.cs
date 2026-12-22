using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.Reporting;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Authorize]
public class ReportingController : ControllerBase
{
    private readonly IReportingService _reportingService;

    public ReportingController(IReportingService reportingService)
        => _reportingService = reportingService;

    [HttpPost("api/lost-reports")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> CreateLostReport([FromForm] CreateLostReportRequest request)
    {
        var userId = GetCurrentUserId();
        var result = await _reportingService.CreateLostReportAsync(userId, request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<LostReportResponseDto>.Ok(result, "Lost item report submitted successfully."));
    }

    [HttpPost("api/found-items")]
    public async Task<IActionResult> CreateFoundItem([FromBody] CreateFoundItemRequest request)
    {
        var userId = GetCurrentUserId();
        var result = await _reportingService.CreateFoundItemAsync(userId, request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<FoundItemResponseDto>.Ok(result, "Found item report submitted and awaiting verification."));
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
