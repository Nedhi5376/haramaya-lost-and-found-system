using LostAndFound.Api.DTOs.Dashboard;

namespace LostAndFound.Api.Services.Interfaces;

public interface IMyActivityService
{
    Task<MyActivityResponseDto> GetMyActivityAsync(int userId);
}
