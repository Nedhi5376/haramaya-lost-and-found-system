using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.Reports;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LostAndFound.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Roles = "Lost & Found Officer,System Administrator")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService) => _reportService = reportService;

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] DateOnly? startDate, [FromQuery] DateOnly? endDate)
    {
        var report = await _reportService.GetSummaryReportAsync(startDate, endDate);
        return Ok(ApiResponse<SummaryReportDto>.Ok(report, "Summary report generated."));
    }
}
