using LostAndFound.Api.DTOs.Admin;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "System Administrator")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService) => _adminService = adminService;

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _adminService.GetAllCategoriesAsync();
        return Ok(ApiResponse<List<CategoryDto>>.Ok(categories, "Categories loaded successfully."));
    }

    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryRequest request)
    {
        var created = await _adminService.CreateCategoryAsync(request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<CategoryDto>.Ok(created, "Category created successfully."));
    }

    [HttpPut("categories/{id:int}")]
    public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpdateCategoryRequest request)
    {
        var updated = await _adminService.UpdateCategoryAsync(id, request);
        return Ok(ApiResponse<CategoryDto>.Ok(updated, "Category updated successfully."));
    }

    [HttpDelete("categories/{id:int}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        await _adminService.DeleteCategoryAsync(id);
        return Ok(ApiResponse<object?>.Ok(null, "Category deleted successfully."));
    }

    [HttpGet("locations")]
    public async Task<IActionResult> GetLocations()
    {
        var locations = await _adminService.GetAllLocationsAsync();
        return Ok(ApiResponse<List<LocationDto>>.Ok(locations, "Locations loaded successfully."));
    }

    [HttpPost("locations")]
    public async Task<IActionResult> CreateLocation([FromBody] CreateLocationRequest request)
    {
        var created = await _adminService.CreateLocationAsync(request);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<LocationDto>.Ok(created, "Location created successfully."));
    }

    [HttpPut("locations/{id:int}")]
    public async Task<IActionResult> UpdateLocation(int id, [FromBody] UpdateLocationRequest request)
    {
        var updated = await _adminService.UpdateLocationAsync(id, request);
        return Ok(ApiResponse<LocationDto>.Ok(updated, "Location updated successfully."));
    }

    [HttpDelete("locations/{id:int}")]
    public async Task<IActionResult> DeleteLocation(int id)
    {
        await _adminService.DeleteLocationAsync(id);
        return Ok(ApiResponse<object?>.Ok(null, "Location deleted successfully."));
    }
}
