using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.LostReports;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class LostReportService : ILostReportService
{
    private readonly AppDbContext _db;

    public LostReportService(AppDbContext db) => _db = db;

    public async Task<UpdatedLostReportResponseDto> UpdateLostReportAsync(
        int lostReportId, int userId, UpdateLostReportRequest request)
    {
        var report = await _db.LostReports.FirstOrDefaultAsync(lr => lr.LostReportId == lostReportId);
        if (report is null)
            throw new AppException("Lost report not found.", StatusCodes.Status404NotFound);

        if (report.ReporterUserId != userId)
            throw new AppException("You can only modify your own lost reports.", StatusCodes.Status403Forbidden);

        if (report.Status != "Open")
            throw new AppException("Matched or resolved reports cannot be modified.", StatusCodes.Status409Conflict);

        if (request.DateLost > DateOnly.FromDateTime(DateTime.Today))
            throw new AppException("Date lost cannot be in the future.", StatusCodes.Status400BadRequest);

        var title = request.Title.Trim();
        var description = request.Description.Trim();
        if (string.IsNullOrWhiteSpace(title))
            throw new AppException("Title is required.", StatusCodes.Status400BadRequest);
        if (string.IsNullOrWhiteSpace(description))
            throw new AppException("Description is required.", StatusCodes.Status400BadRequest);

        await EnsureActiveReferencesAsync(request.CategoryId, request.LocationId);

        report.Title = title;
        report.CategoryId = request.CategoryId;
        report.LocationId = request.LocationId;
        report.DateLost = request.DateLost;
        report.Description = description;
        report.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return new UpdatedLostReportResponseDto
        {
            LostReportId = report.LostReportId,
            ReferenceCode = report.ReferenceCode,
            CategoryId = report.CategoryId,
            LocationId = report.LocationId,
            Title = report.Title,
            Description = report.Description,
            DateLost = report.DateLost,
            PhotoUrl = report.PhotoPath,
            Status = report.Status,
            CreatedAt = report.CreatedAt,
            UpdatedAt = report.UpdatedAt
        };
    }

    public async Task<CancelLostReportResponseDto> CancelLostReportAsync(int lostReportId, int userId)
    {
        var report = await _db.LostReports.FirstOrDefaultAsync(lr => lr.LostReportId == lostReportId);
        if (report is null)
            throw new AppException("Lost report not found.", StatusCodes.Status404NotFound);

        if (report.ReporterUserId != userId)
            throw new AppException("You can only modify your own lost reports.", StatusCodes.Status403Forbidden);

        if (report.Status != "Open")
            throw new AppException("Matched or resolved reports cannot be modified.", StatusCodes.Status409Conflict);

        var now = DateTime.UtcNow;
        report.Status = "Cancelled";
        report.UpdatedAt = now;

        await _db.SaveChangesAsync();

        return new CancelLostReportResponseDto
        {
            LostReportId = report.LostReportId,
            Status = report.Status,
            UpdatedAt = now
        };
    }

    private async Task EnsureActiveReferencesAsync(int categoryId, int locationId)
    {
        var category = await _db.ItemCategories
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.CategoryId == categoryId);
        if (category is null)
            throw new AppException("Selected category does not exist or is inactive.", StatusCodes.Status404NotFound);
        if (!category.IsActive)
            throw new AppException("Selected category does not exist or is inactive.", StatusCodes.Status400BadRequest);

        var location = await _db.CampusLocations
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.LocationId == locationId);
        if (location is null)
            throw new AppException("Selected location does not exist or is inactive.", StatusCodes.Status404NotFound);
        if (!location.IsActive)
            throw new AppException("Selected location does not exist or is inactive.", StatusCodes.Status400BadRequest);
    }
}
