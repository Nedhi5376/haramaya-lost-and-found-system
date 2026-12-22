using LostAndFound.Api.DTOs.Admin;

namespace LostAndFound.Api.Services.Interfaces;

public interface IAdminUserService
{
    Task<List<AdminUserDto>> GetAllUsersAsync();
    Task<AdminUserDto> UpdateUserAsync(int userId, UpdateAdminUserRequest request);
}
