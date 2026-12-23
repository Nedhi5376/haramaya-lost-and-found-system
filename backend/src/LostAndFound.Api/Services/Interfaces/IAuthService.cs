using LostAndFound.Api.DTOs.Auth;

namespace LostAndFound.Api.Services.Interfaces;

public interface IAuthService
{
    Task<UserSummaryDto> RegisterAsync(RegisterRequest request);
    Task<LoginResponseDto> LoginAsync(LoginRequest request);
}
