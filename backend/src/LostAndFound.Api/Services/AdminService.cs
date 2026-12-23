using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Admin;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Models;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class AdminService : IAdminService
{
    private readonly AppDbContext _db;

    public AdminService(AppDbContext db) => _db = db;

    public async Task<List<CategoryDto>> GetAllCategoriesAsync()
    {
        return await _db.ItemCategories
            .AsNoTracking()
            .OrderBy(c => c.CategoryName)
            .Select(c => new CategoryDto
            {
                CategoryId = c.CategoryId,
                Name = c.CategoryName,
                IsActive = c.IsActive,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryRequest request)
    {
        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            throw new AppException("Name is required.", StatusCodes.Status400BadRequest);

        var normalized = name.ToLowerInvariant();
        if (await _db.ItemCategories.AnyAsync(c => c.CategoryName.ToLower() == normalized))
            throw new AppException("Name already exists.", StatusCodes.Status409Conflict);

        var category = new ItemCategory
        {
            CategoryName = name,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _db.ItemCategories.Add(category);
        await _db.SaveChangesAsync();

        return MapCategory(category);
    }

    public async Task<CategoryDto> UpdateCategoryAsync(int categoryId, UpdateCategoryRequest request)
    {
        var category = await _db.ItemCategories.FirstOrDefaultAsync(c => c.CategoryId == categoryId);
        if (category is null)
            throw new AppException("Category not found.", StatusCodes.Status404NotFound);

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            throw new AppException("Name is required.", StatusCodes.Status400BadRequest);

        var normalized = name.ToLowerInvariant();
        var duplicateExists = await _db.ItemCategories
            .AnyAsync(c => c.CategoryId != categoryId && c.CategoryName.ToLower() == normalized);
        if (duplicateExists)
            throw new AppException("Name already exists.", StatusCodes.Status409Conflict);

        category.CategoryName = name;
        if (request.IsActive.HasValue)
            category.IsActive = request.IsActive.Value;

        await _db.SaveChangesAsync();
        return MapCategory(category);
    }

    public async Task DeleteCategoryAsync(int categoryId)
    {
        var category = await _db.ItemCategories.FirstOrDefaultAsync(c => c.CategoryId == categoryId);
        if (category is null)
            throw new AppException("Category not found.", StatusCodes.Status404NotFound);

        var isInUse = await _db.LostReports.AnyAsync(lr => lr.CategoryId == categoryId)
                   || await _db.FoundItems.AnyAsync(fi => fi.CategoryId == categoryId);
        if (isInUse)
            throw new AppException(
                "Category is in use and cannot be deleted. Deactivate it instead.",
                StatusCodes.Status409Conflict);

        _db.ItemCategories.Remove(category);
        await _db.SaveChangesAsync();
    }

    public async Task<List<LocationDto>> GetAllLocationsAsync()
    {
        return await _db.CampusLocations
            .AsNoTracking()
            .OrderBy(l => l.LocationName)
            .Select(l => new LocationDto
            {
                LocationId = l.LocationId,
                Name = l.LocationName,
                IsActive = l.IsActive,
                CreatedAt = l.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<LocationDto> CreateLocationAsync(CreateLocationRequest request)
    {
        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            throw new AppException("Name is required.", StatusCodes.Status400BadRequest);

        var normalized = name.ToLowerInvariant();
        if (await _db.CampusLocations.AnyAsync(l => l.LocationName.ToLower() == normalized))
            throw new AppException("Name already exists.", StatusCodes.Status409Conflict);

        var location = new CampusLocation
        {
            LocationName = name,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _db.CampusLocations.Add(location);
        await _db.SaveChangesAsync();

        return MapLocation(location);
    }

    public async Task<LocationDto> UpdateLocationAsync(int locationId, UpdateLocationRequest request)
    {
        var location = await _db.CampusLocations.FirstOrDefaultAsync(l => l.LocationId == locationId);
        if (location is null)
            throw new AppException("Location not found.", StatusCodes.Status404NotFound);

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            throw new AppException("Name is required.", StatusCodes.Status400BadRequest);

        var normalized = name.ToLowerInvariant();
        var duplicateExists = await _db.CampusLocations
            .AnyAsync(l => l.LocationId != locationId && l.LocationName.ToLower() == normalized);
        if (duplicateExists)
            throw new AppException("Name already exists.", StatusCodes.Status409Conflict);

        location.LocationName = name;
        if (request.IsActive.HasValue)
            location.IsActive = request.IsActive.Value;

        await _db.SaveChangesAsync();
        return MapLocation(location);
    }

    public async Task DeleteLocationAsync(int locationId)
    {
        var location = await _db.CampusLocations.FirstOrDefaultAsync(l => l.LocationId == locationId);
        if (location is null)
            throw new AppException("Location not found.", StatusCodes.Status404NotFound);

        var isInUse = await _db.LostReports.AnyAsync(lr => lr.LocationId == locationId)
                   || await _db.FoundItems.AnyAsync(fi => fi.LocationId == locationId);
        if (isInUse)
            throw new AppException(
                "Location is in use and cannot be deleted. Deactivate it instead.",
                StatusCodes.Status409Conflict);

        _db.CampusLocations.Remove(location);
        await _db.SaveChangesAsync();
    }

    private static CategoryDto MapCategory(ItemCategory category) => new()
    {
        CategoryId = category.CategoryId,
        Name = category.CategoryName,
        IsActive = category.IsActive,
        CreatedAt = category.CreatedAt
    };

    private static LocationDto MapLocation(CampusLocation location) => new()
    {
        LocationId = location.LocationId,
        Name = location.LocationName,
        IsActive = location.IsActive,
        CreatedAt = location.CreatedAt
    };
}
