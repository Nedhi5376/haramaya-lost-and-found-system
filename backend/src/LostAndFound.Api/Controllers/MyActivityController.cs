using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.Dashboard;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/my-activity")]
[Authorize]
public class MyActivityController : ControllerBase
{
    private readonly IMyActivityService _myActivityService;

    public MyActivityController(IMyActivityService myActivityService)
        => _myActivityService = myActivityService;

    [HttpGet]
    public async Task<IActionResult> GetMyActivity()
    {
        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
               ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(sub, out var userId))
            throw new AppException("Invalid user token.", StatusCodes.Status401Unauthorized);

        var result = await _myActivityService.GetMyActivityAsync(userId);
        return Ok(ApiResponse<MyActivityResponseDto>.Ok(result, "Personal activity loaded successfully."));
    }
}
