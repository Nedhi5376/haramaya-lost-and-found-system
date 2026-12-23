using LostAndFound.Api.DTOs.LostReports;

namespace LostAndFound.Api.Services.Interfaces;

public interface ILostReportService
{
    Task<UpdatedLostReportResponseDto> UpdateLostReportAsync(int lostReportId, int userId, UpdateLostReportRequest request);
    Task<CancelLostReportResponseDto> CancelLostReportAsync(int lostReportId, int userId);
}
