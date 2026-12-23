using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Officer;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class OfficerService : IOfficerService
{
    private readonly AppDbContext _db;

    public OfficerService(AppDbContext db) => _db = db;

    public async Task<List<PendingFoundItemDto>> GetPendingFoundItemsAsync()
    {
        return await _db.FoundItems
            .AsNoTracking()
            .Where(fi => fi.Status == "Pending Verification")
            .OrderBy(fi => fi.CreatedAt)
            .Select(fi => new PendingFoundItemDto
            {
                FoundItemId = fi.FoundItemId,
                ReferenceCode = fi.ReferenceCode,
                Title = fi.Title,
                CategoryId = fi.CategoryId,
                CategoryName = fi.Category.CategoryName,
                LocationId = fi.LocationId,
                LocationName = fi.Location.LocationName,
                PublicDescription = fi.PublicDescription,
                PrivateDetails = fi.PrivateDetails,
                DateFound = fi.DateFound,
                Status = fi.Status,
                FoundByUserId = fi.FoundByUserId,
                FoundByName = fi.FoundByUser.FullName,
                CreatedAt = fi.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<VerifyFoundItemResponseDto> VerifyFoundItemAsync(
        int foundItemId, int officerUserId, VerifyFoundItemRequest request)
    {
        var storageBinCode = request.StorageBinCode?.Trim();
        if (string.IsNullOrWhiteSpace(storageBinCode))
            throw new AppException("Storage location code is required.", StatusCodes.Status400BadRequest);

        if (storageBinCode.Length > 40)
            throw new AppException("Storage location code cannot exceed 40 characters.", StatusCodes.Status400BadRequest);

        var item = await _db.FoundItems.FirstOrDefaultAsync(fi => fi.FoundItemId == foundItemId);
        if (item is null)
            throw new AppException("Found item not found.", StatusCodes.Status404NotFound);

        if (item.Status != "Pending Verification")
            throw new AppException("Only items pending verification can be verified.", StatusCodes.Status409Conflict);

        var now = DateTime.UtcNow;
        item.Status = "Available";
        item.StorageBinCode = storageBinCode;
        item.CheckedByUserId = officerUserId;
        item.CheckedAt = now;
        item.RejectionNote = null;

        await _db.SaveChangesAsync();

        return new VerifyFoundItemResponseDto
        {
            FoundItemId = item.FoundItemId,
            Status = item.Status,
            StorageBinCode = item.StorageBinCode,
            CheckedByUserId = officerUserId,
            CheckedAt = now
        };
    }

    public async Task<RejectFoundItemResponseDto> RejectFoundItemAsync(
        int foundItemId, int officerUserId, RejectFoundItemRequest request)
    {
        var rejectionNote = request.RejectionNote?.Trim();
        if (string.IsNullOrWhiteSpace(rejectionNote))
            throw new AppException("Rejection note is required.", StatusCodes.Status400BadRequest);

        if (rejectionNote.Length > 500)
            throw new AppException("Rejection note cannot exceed 500 characters.", StatusCodes.Status400BadRequest);

        var item = await _db.FoundItems.FirstOrDefaultAsync(fi => fi.FoundItemId == foundItemId);
        if (item is null)
            throw new AppException("Found item not found.", StatusCodes.Status404NotFound);

        if (item.Status != "Pending Verification")
            throw new AppException("Only items pending verification can be rejected.", StatusCodes.Status409Conflict);

        var now = DateTime.UtcNow;
        item.Status = "Rejected";
        item.RejectionNote = rejectionNote;
        item.StorageBinCode = null;
        item.CheckedByUserId = officerUserId;
        item.CheckedAt = now;

        await _db.SaveChangesAsync();

        return new RejectFoundItemResponseDto
        {
            FoundItemId = item.FoundItemId,
            Status = item.Status,
            RejectionNote = item.RejectionNote,
            CheckedByUserId = officerUserId,
            CheckedAt = now
        };
    }
}
