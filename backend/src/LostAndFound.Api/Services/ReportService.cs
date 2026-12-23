using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Reports;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class ReportService : IReportService
{
    private static readonly string[] VerifiedStatuses = ["Available", "Claimed", "Returned"];

    private readonly AppDbContext _db;

    public ReportService(AppDbContext db) => _db = db;

    public async Task<SummaryReportDto> GetSummaryReportAsync(DateOnly? startDate, DateOnly? endDate)
    {
        if (startDate.HasValue && endDate.HasValue && startDate.Value > endDate.Value)
            throw new AppException("Start date must be on or before end date.", StatusCodes.Status400BadRequest);

        var lostQuery = _db.LostReports.AsNoTracking().AsQueryable();
        var foundQuery = _db.FoundItems.AsNoTracking().AsQueryable();

        if (startDate.HasValue)
        {
            lostQuery = lostQuery.Where(lr => lr.DateLost >= startDate.Value);
            foundQuery = foundQuery.Where(fi => fi.DateFound >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            lostQuery = lostQuery.Where(lr => lr.DateLost <= endDate.Value);
            foundQuery = foundQuery.Where(fi => fi.DateFound <= endDate.Value);
        }

        var lostReports = await lostQuery
            .Select(lr => new
            {
                CategoryName = lr.Category.CategoryName,
                LocationName = lr.Location.LocationName
            })
            .ToListAsync();

        var foundItems = await foundQuery
            .Select(fi => new
            {
                CategoryName = fi.Category.CategoryName,
                LocationName = fi.Location.LocationName,
                fi.Status
            })
            .ToListAsync();

        var verifiedFound = foundItems.Where(fi => VerifiedStatuses.Contains(fi.Status)).ToList();
        var totalLost = lostReports.Count;
        var totalVerifiedFound = verifiedFound.Count;
        var totalReturned = foundItems.Count(fi => fi.Status == "Returned");
        var totalPending = foundItems.Count(fi => fi.Status == "Pending Verification");

        var recoveryRatePercent = totalVerifiedFound == 0
            ? 0.0
            : Math.Round((double)totalReturned / totalVerifiedFound * 100.0, 2);

        var categoryNames = lostReports.Select(x => x.CategoryName)
            .Concat(verifiedFound.Select(x => x.CategoryName))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(n => n)
            .ToList();

        var byCategory = categoryNames
            .Select(name => new CategoryReportRowDto
            {
                CategoryName = name,
                LostCount = lostReports.Count(lr => string.Equals(lr.CategoryName, name, StringComparison.OrdinalIgnoreCase)),
                FoundCount = verifiedFound.Count(fi => string.Equals(fi.CategoryName, name, StringComparison.OrdinalIgnoreCase)),
                ReturnedCount = verifiedFound.Count(fi => fi.Status == "Returned" && string.Equals(fi.CategoryName, name, StringComparison.OrdinalIgnoreCase))
            })
            .ToList();

        var locationNames = lostReports.Select(x => x.LocationName)
            .Concat(verifiedFound.Select(x => x.LocationName))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(n => n)
            .ToList();

        var byLocation = locationNames
            .Select(name => new LocationReportRowDto
            {
                LocationName = name,
                LostCount = lostReports.Count(lr => string.Equals(lr.LocationName, name, StringComparison.OrdinalIgnoreCase)),
                FoundCount = verifiedFound.Count(fi => string.Equals(fi.LocationName, name, StringComparison.OrdinalIgnoreCase)),
                ReturnedCount = verifiedFound.Count(fi => fi.Status == "Returned" && string.Equals(fi.LocationName, name, StringComparison.OrdinalIgnoreCase))
            })
            .ToList();

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var agingCutoff = today.AddDays(-30);

        var agingRaw = await _db.FoundItems
            .AsNoTracking()
            .Where(fi => fi.Status == "Available" && fi.DateFound < agingCutoff)
            .Select(fi => new
            {
                fi.FoundItemId,
                fi.ReferenceCode,
                fi.Title,
                fi.StorageBinCode,
                fi.DateFound
            })
            .ToListAsync();

        var agingItems = agingRaw
            .Select(fi => new AgingUnclaimedItemDto
            {
                FoundItemId = fi.FoundItemId,
                ReferenceCode = fi.ReferenceCode,
                Title = fi.Title,
                StorageBinCode = fi.StorageBinCode,
                DateFound = fi.DateFound,
                DaysSinceFound = today.DayNumber - fi.DateFound.DayNumber
            })
            .OrderByDescending(fi => fi.DaysSinceFound)
            .ThenBy(fi => fi.FoundItemId)
            .ToList();

        return new SummaryReportDto
        {
            TotalLostReports = totalLost,
            TotalVerifiedFoundItems = totalVerifiedFound,
            TotalReturnedItems = totalReturned,
            TotalPendingItems = totalPending,
            RecoveryRatePercent = recoveryRatePercent,
            ByCategory = byCategory,
            ByLocation = byLocation,
            AgingUnclaimedItems = agingItems
        };
    }
}
