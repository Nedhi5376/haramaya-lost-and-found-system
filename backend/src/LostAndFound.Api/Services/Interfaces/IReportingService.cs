using LostAndFound.Api.DTOs.Reporting;

namespace LostAndFound.Api.Services.Interfaces;

public interface IReportingService
{
    Task<LostReportResponseDto> CreateLostReportAsync(int userId, CreateLostReportRequest request);
    Task<FoundItemResponseDto> CreateFoundItemAsync(int userId, CreateFoundItemRequest request);
}
