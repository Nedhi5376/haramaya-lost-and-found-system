using LostAndFound.Api.DTOs.Admin;

namespace LostAndFound.Api.Services.Interfaces;

public interface IAdminService
{
    Task<List<CategoryDto>> GetAllCategoriesAsync();
    Task<CategoryDto> CreateCategoryAsync(CreateCategoryRequest request);
    Task<CategoryDto> UpdateCategoryAsync(int categoryId, UpdateCategoryRequest request);
    Task DeleteCategoryAsync(int categoryId);

    Task<List<LocationDto>> GetAllLocationsAsync();
    Task<LocationDto> CreateLocationAsync(CreateLocationRequest request);
    Task<LocationDto> UpdateLocationAsync(int locationId, UpdateLocationRequest request);
    Task DeleteLocationAsync(int locationId);
}
