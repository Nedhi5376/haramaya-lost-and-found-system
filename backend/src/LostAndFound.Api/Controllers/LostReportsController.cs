using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.LostReports;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/lost-reports")]
[Authorize]
public class LostReportsController : ControllerBase
{
    private readonly ILostReportService _lostReportService;

    public LostReportsController(ILostReportService lostReportService)
        => _lostReportService = lostReportService;

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateLostReportRequest request)
    {
        var userId = GetCurrentUserId();
        var updated = await _lostReportService.UpdateLostReportAsync(id, userId, request);
        return Ok(ApiResponse<UpdatedLostReportResponseDto>.Ok(updated, "Lost report updated successfully."));
    }

    [HttpPatch("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = GetCurrentUserId();
        var cancelled = await _lostReportService.CancelLostReportAsync(id, userId);
        return Ok(ApiResponse<CancelLostReportResponseDto>.Ok(cancelled, "Lost report cancelled."));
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
