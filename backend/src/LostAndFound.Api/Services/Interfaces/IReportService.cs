using LostAndFound.Api.DTOs.Reports;

namespace LostAndFound.Api.Services.Interfaces;

public interface IReportService
{
    Task<SummaryReportDto> GetSummaryReportAsync(DateOnly? startDate, DateOnly? endDate);
}
