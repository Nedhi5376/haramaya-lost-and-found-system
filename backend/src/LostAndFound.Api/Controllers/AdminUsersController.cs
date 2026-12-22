using LostAndFound.Api.DTOs.Admin;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = "System Administrator")]
public class AdminUsersController : ControllerBase
{
    private readonly IAdminUserService _adminUserService;

    public AdminUsersController(IAdminUserService adminUserService)
        => _adminUserService = adminUserService;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var users = await _adminUserService.GetAllUsersAsync();
        return Ok(ApiResponse<List<AdminUserDto>>.Ok(users, "Users loaded successfully."));
    }

    [HttpPatch("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAdminUserRequest request)
    {
        var updated = await _adminUserService.UpdateUserAsync(id, request);
        return Ok(ApiResponse<AdminUserDto>.Ok(updated, "User updated successfully."));
    }
}
