using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Reporting;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Models;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class ReportingService : IReportingService
{
    private const long MaxPhotoBytes = 2 * 1024 * 1024; // 2 MB
    private static readonly string[] AllowedContentTypes = ["image/jpeg", "image/png"];

    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public ReportingService(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    public async Task<LostReportResponseDto> CreateLostReportAsync(int userId, CreateLostReportRequest request)
    {
        if (request.DateLost > DateOnly.FromDateTime(DateTime.Today))
            throw new AppException("Date lost cannot be in the future.", StatusCodes.Status400BadRequest);

        await EnsureActiveReferencesAsync(request.CategoryId, request.LocationId);

        string? photoPath = null;
        string? photoContentType = null;
        int? photoSizeBytes = null;
        string? uploadedFilePath = null;

        if (request.Photo is { Length: > 0 })
        {
            var contentType = request.Photo.ContentType.ToLowerInvariant();
            if (!AllowedContentTypes.Contains(contentType))
                throw new AppException("Only JPG and PNG images are allowed.", StatusCodes.Status400BadRequest);

            if (request.Photo.Length > MaxPhotoBytes)
                throw new AppException("Photo size must be 2 MB or less.", StatusCodes.Status400BadRequest);

            var ext = contentType == "image/png" ? ".png" : ".jpg";
            var uploadsDir = Path.Combine(_env.ContentRootPath, "Uploads", "lost-photos");
            Directory.CreateDirectory(uploadsDir);

            var fileName = $"{Guid.NewGuid():N}{ext}";
            var fullPath = Path.Combine(uploadsDir, fileName);

            await using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await request.Photo.CopyToAsync(stream);
            }

            uploadedFilePath = fullPath;
            photoPath = $"/uploads/lost-photos/{fileName}";
            photoContentType = contentType;
            photoSizeBytes = (int)request.Photo.Length;
        }

        var report = new LostReport
        {
            ReferenceCode = ReferenceCodeHelper.GenerateLostReportCode(),
            ReporterUserId = userId,
            CategoryId = request.CategoryId,
            LocationId = request.LocationId,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            DateLost = request.DateLost,
            PhotoPath = photoPath,
            PhotoContentType = photoContentType,
            PhotoSizeBytes = photoSizeBytes,
            Status = "Open",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.LostReports.Add(report);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch
        {
            if (uploadedFilePath is not null && File.Exists(uploadedFilePath))
                File.Delete(uploadedFilePath);
            throw;
        }

        return new LostReportResponseDto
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
            CreatedAt = report.CreatedAt
        };
    }

    public async Task<FoundItemResponseDto> CreateFoundItemAsync(int userId, CreateFoundItemRequest request)
    {
        if (request.DateFound > DateOnly.FromDateTime(DateTime.Today))
            throw new AppException("Date found cannot be in the future.", StatusCodes.Status400BadRequest);

        await EnsureActiveReferencesAsync(request.CategoryId, request.LocationId);

        var item = new FoundItem
        {
            ReferenceCode = ReferenceCodeHelper.GenerateFoundItemCode(),
            FoundByUserId = userId,
            CategoryId = request.CategoryId,
            LocationId = request.LocationId,
            Title = request.Title.Trim(),
            PublicDescription = request.PublicDescription.Trim(),
            PrivateDetails = string.IsNullOrWhiteSpace(request.PrivateDetails)
                ? null
                : request.PrivateDetails.Trim(),
            DateFound = request.DateFound,
            Status = "Pending Verification",
            CreatedAt = DateTime.UtcNow
        };

        _db.FoundItems.Add(item);
        await _db.SaveChangesAsync();

        return new FoundItemResponseDto
        {
            FoundItemId = item.FoundItemId,
            ReferenceCode = item.ReferenceCode,
            CategoryId = item.CategoryId,
            LocationId = item.LocationId,
            Title = item.Title,
            PublicDescription = item.PublicDescription,
            DateFound = item.DateFound,
            Status = item.Status,
            CreatedAt = item.CreatedAt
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
