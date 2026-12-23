using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Dashboard;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class MyActivityService : IMyActivityService
{
    private readonly AppDbContext _db;

    public MyActivityService(AppDbContext db) => _db = db;

    public async Task<MyActivityResponseDto> GetMyActivityAsync(int userId)
    {
        var lostReports = await _db.LostReports
            .Where(lr => lr.ReporterUserId == userId)
            .OrderByDescending(lr => lr.CreatedAt)
            .Select(lr => new MyLostReportDto
            {
                LostReportId = lr.LostReportId,
                ReferenceCode = lr.ReferenceCode,
                Title = lr.Title,
                CategoryName = lr.Category.CategoryName,
                LocationName = lr.Location.LocationName,
                DateLost = lr.DateLost,
                Status = lr.Status,
                IsMatched = lr.Match != null,
                MatchNotice = lr.Match != null
                    ? "A potential match has been recorded by the Lost & Found Office."
                    : null,
                CreatedAt = lr.CreatedAt
            })
            .ToListAsync();

        var foundReports = await _db.FoundItems
            .Where(fi => fi.FoundByUserId == userId)
            .OrderByDescending(fi => fi.CreatedAt)
            .Select(fi => new MyFoundReportDto
            {
                FoundItemId = fi.FoundItemId,
                ReferenceCode = fi.ReferenceCode,
                Title = fi.Title,
                CategoryName = fi.Category.CategoryName,
                LocationName = fi.Location.LocationName,
                DateFound = fi.DateFound,
                Status = fi.Status,
                CreatedAt = fi.CreatedAt
            })
            .ToListAsync();

        var claims = await _db.Claims
            .Where(c => c.ClaimantUserId == userId)
            .OrderByDescending(c => c.SubmittedAt)
            .Select(c => new MyClaimDto
            {
                ClaimId = c.ClaimId,
                FoundItemId = c.FoundItemId,
                FoundItemTitle = c.FoundItem.Title,
                Status = c.Status,
                SubmittedAt = c.SubmittedAt,
                StorageBinCode = c.Status == "Approved" ? c.FoundItem.StorageBinCode : null,
                PickupInstructions = c.Status == "Approved"
                    ? "Visit the Haramaya University Lost & Found Office with your Campus ID to collect this item."
                    : null,
                RejectionReason = c.Status == "Rejected" ? c.RejectionReason : null
            })
            .ToListAsync();

        return new MyActivityResponseDto
        {
            LostReports = lostReports,
            FoundReports = foundReports,
            Claims = claims
        };
    }
}
