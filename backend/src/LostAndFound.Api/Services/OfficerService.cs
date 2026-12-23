using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Officer;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Models;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class OfficerService : IOfficerService
{
    private const string AutoRejectReason = "Approved for another verified claimant.";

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

    public async Task<List<SuggestedMatchDto>> GetSuggestedMatchesAsync(int foundItemId)
    {
        var foundItem = await _db.FoundItems
            .AsNoTracking()
            .FirstOrDefaultAsync(fi => fi.FoundItemId == foundItemId);
        if (foundItem is null)
            throw new AppException("Found item not found.", StatusCodes.Status404NotFound);

        var openReports = await _db.LostReports
            .AsNoTracking()
            .Include(lr => lr.Category)
            .Include(lr => lr.Location)
            .Where(lr => lr.Status == "Open" && lr.Match == null && lr.CategoryId == foundItem.CategoryId)
            .ToListAsync();

        var suggestions = openReports
            .Select(lr =>
            {
                var categoryMatches = lr.CategoryId == foundItem.CategoryId;
                var locationMatches = lr.LocationId == foundItem.LocationId;
                var dateDiff = Math.Abs(foundItem.DateFound.DayNumber - lr.DateLost.DayNumber);
                var score = (categoryMatches ? 50 : 0)
                          + (locationMatches ? 30 : 0)
                          + Math.Max(0, 20 - dateDiff);

                return new SuggestedMatchDto
                {
                    LostReportId = lr.LostReportId,
                    ReferenceCode = lr.ReferenceCode,
                    Title = lr.Title,
                    Description = lr.Description,
                    CategoryId = lr.CategoryId,
                    CategoryName = lr.Category.CategoryName,
                    LocationId = lr.LocationId,
                    LocationName = lr.Location.LocationName,
                    DateLost = lr.DateLost,
                    Status = lr.Status,
                    CategoryMatches = categoryMatches,
                    LocationMatches = locationMatches,
                    DateDifferenceDays = dateDiff,
                    MatchScore = score
                };
            })
            .OrderByDescending(s => s.MatchScore)
            .ThenBy(s => s.DateDifferenceDays)
            .ToList();

        return suggestions;
    }

    public async Task<MatchResponseDto> ConfirmMatchAsync(int officerUserId, ConfirmMatchRequest request)
    {
        await using var transaction = await _db.Database.BeginTransactionAsync();
        try
        {
            var lostReport = await _db.LostReports
                .Include(lr => lr.Match)
                .FirstOrDefaultAsync(lr => lr.LostReportId == request.LostReportId);
            if (lostReport is null)
                throw new AppException("Lost report not found.", StatusCodes.Status404NotFound);

            var foundItem = await _db.FoundItems
                .Include(fi => fi.Match)
                .FirstOrDefaultAsync(fi => fi.FoundItemId == request.FoundItemId);
            if (foundItem is null)
                throw new AppException("Found item not found.", StatusCodes.Status404NotFound);

            if (lostReport.Status is "Resolved" or "Cancelled")
                throw new AppException("Resolved or cancelled lost reports cannot be matched.", StatusCodes.Status409Conflict);

            if (lostReport.Status == "Matched" || lostReport.Match is not null)
                throw new AppException("Lost report is already matched.", StatusCodes.Status409Conflict);

            if (foundItem.Status != "Available")
                throw new AppException("Only available found items can be matched.", StatusCodes.Status409Conflict);

            if (foundItem.Match is not null)
                throw new AppException("Found item is already matched.", StatusCodes.Status409Conflict);

            var now = DateTime.UtcNow;
            var match = new Match
            {
                LostReportId = lostReport.LostReportId,
                FoundItemId = foundItem.FoundItemId,
                MatchedByUserId = officerUserId,
                MatchedAt = now
            };

            _db.Matches.Add(match);
            lostReport.Status = "Matched";
            lostReport.UpdatedAt = now;

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            return new MatchResponseDto
            {
                MatchId = match.MatchId,
                LostReportId = match.LostReportId,
                FoundItemId = match.FoundItemId,
                LostReportStatus = lostReport.Status,
                MatchedAt = now
            };
        }
        catch (AppException)
        {
            await transaction.RollbackAsync();
            throw;
        }
        catch (DbUpdateException)
        {
            await transaction.RollbackAsync();
            throw new AppException("Match could not be created because the report or item is already matched.", StatusCodes.Status409Conflict);
        }
    }

    public async Task<List<PendingClaimReviewDto>> GetPendingClaimsAsync()
    {
        return await _db.Claims
            .AsNoTracking()
            .Where(c => c.Status == "Pending")
            .OrderBy(c => c.SubmittedAt)
            .Select(c => new PendingClaimReviewDto
            {
                ClaimId = c.ClaimId,
                FoundItemId = c.FoundItemId,
                FoundItemReferenceCode = c.FoundItem.ReferenceCode,
                FoundItemTitle = c.FoundItem.Title,
                PublicDescription = c.FoundItem.PublicDescription,
                PrivateDetails = c.FoundItem.PrivateDetails,
                StorageBinCode = c.FoundItem.StorageBinCode,
                ClaimantUserId = c.ClaimantUserId,
                ClaimantName = c.ClaimantUser.FullName,
                ClaimantEmail = c.ClaimantUser.Email,
                ContactPhone = c.ContactPhone,
                ProofDescription = c.ProofDescription,
                Status = c.Status,
                SubmittedAt = c.SubmittedAt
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

    public async Task<ApproveClaimResponseDto> ApproveClaimAsync(int claimId, int officerUserId)
    {
        await using var transaction = await _db.Database.BeginTransactionAsync();
        try
        {
            var claim = await _db.Claims
                .Include(c => c.FoundItem)
                .FirstOrDefaultAsync(c => c.ClaimId == claimId);
            if (claim is null)
                throw new AppException("Claim not found.", StatusCodes.Status404NotFound);

            if (claim.Status != "Pending")
                throw new AppException("Only pending claims can be approved.", StatusCodes.Status409Conflict);

            if (claim.FoundItem.Status != "Available")
                throw new AppException("Found item is no longer available for approval.", StatusCodes.Status409Conflict);

            var now = DateTime.UtcNow;

            claim.Status = "Approved";
            claim.ReviewedByUserId = officerUserId;
            claim.ReviewedAt = now;
            claim.RejectionReason = null;

            claim.FoundItem.Status = "Claimed";

            var otherPendingClaims = await _db.Claims
                .Where(c => c.FoundItemId == claim.FoundItemId && c.ClaimId != claim.ClaimId && c.Status == "Pending")
                .ToListAsync();

            foreach (var other in otherPendingClaims)
            {
                other.Status = "Rejected";
                other.ReviewedByUserId = officerUserId;
                other.ReviewedAt = now;
                other.RejectionReason = AutoRejectReason;
            }

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            return new ApproveClaimResponseDto
            {
                ClaimId = claim.ClaimId,
                Status = claim.Status,
                ItemStatus = claim.FoundItem.Status,
                AutoRejectedCount = otherPendingClaims.Count,
                ReviewedAt = now
            };
        }
        catch (AppException)
        {
            await transaction.RollbackAsync();
            throw;
        }
        catch (DbUpdateException)
        {
            await transaction.RollbackAsync();
            throw new AppException("Another claim has already been approved for this item.", StatusCodes.Status409Conflict);
        }
    }

    public async Task<RejectClaimResponseDto> RejectClaimAsync(
        int claimId, int officerUserId, RejectClaimRequest request)
    {
        var reason = request.RejectionReason?.Trim();
        if (string.IsNullOrWhiteSpace(reason))
            throw new AppException("Rejection reason is required.", StatusCodes.Status400BadRequest);
        if (reason.Length > 500)
            throw new AppException("Rejection reason cannot exceed 500 characters.", StatusCodes.Status400BadRequest);

        var claim = await _db.Claims.FirstOrDefaultAsync(c => c.ClaimId == claimId);
        if (claim is null)
            throw new AppException("Claim not found.", StatusCodes.Status404NotFound);

        if (claim.Status != "Pending")
            throw new AppException("Only pending claims can be rejected.", StatusCodes.Status409Conflict);

        var now = DateTime.UtcNow;
        claim.Status = "Rejected";
        claim.RejectionReason = reason;
        claim.ReviewedByUserId = officerUserId;
        claim.ReviewedAt = now;

        await _db.SaveChangesAsync();

        return new RejectClaimResponseDto
        {
            ClaimId = claim.ClaimId,
            Status = claim.Status,
            RejectionReason = claim.RejectionReason,
            ReviewedAt = now
        };
    }

    public async Task<HandoverResponseDto> RecordHandoverAsync(int officerUserId, RecordHandoverRequest request)
    {
        var idDocType = request.IdDocumentType?.Trim();
        var idDocNumber = request.IdDocumentNumber?.Trim();
        var notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();

        if (string.IsNullOrWhiteSpace(idDocType))
            throw new AppException("ID document type is required.", StatusCodes.Status400BadRequest);
        if (idDocType.Length > 50)
            throw new AppException("ID document type cannot exceed 50 characters.", StatusCodes.Status400BadRequest);

        if (string.IsNullOrWhiteSpace(idDocNumber))
            throw new AppException("ID document number is required.", StatusCodes.Status400BadRequest);
        if (idDocNumber.Length > 60)
            throw new AppException("ID document number cannot exceed 60 characters.", StatusCodes.Status400BadRequest);

        if (notes is { Length: > 500 })
            throw new AppException("Notes cannot exceed 500 characters.", StatusCodes.Status400BadRequest);

        await using var transaction = await _db.Database.BeginTransactionAsync();
        try
        {
            var claim = await _db.Claims
                .Include(c => c.Handover)
                .Include(c => c.FoundItem)
                    .ThenInclude(fi => fi.Match)
                        .ThenInclude(m => m!.LostReport)
                .FirstOrDefaultAsync(c => c.ClaimId == request.ClaimId);

            if (claim is null)
                throw new AppException("Claim not found.", StatusCodes.Status404NotFound);

            if (claim.Handover is not null || claim.FoundItem.Status == "Returned")
                throw new AppException("Handover has already been recorded for this item.", StatusCodes.Status409Conflict);

            if (claim.Status != "Approved" || claim.FoundItem.Status != "Claimed")
                throw new AppException("An approved claim is required before handover.", StatusCodes.Status409Conflict);

            var now = DateTime.UtcNow;
            var handover = new Handover
            {
                ClaimId = claim.ClaimId,
                HandedByUserId = officerUserId,
                IdDocumentType = idDocType,
                IdDocumentNumber = idDocNumber,
                Notes = notes,
                HandedOverAt = now
            };

            _db.Handovers.Add(handover);
            claim.FoundItem.Status = "Returned";

            string? lostReportStatus = null;
            if (claim.FoundItem.Match?.LostReport is not null)
            {
                var linkedReport = claim.FoundItem.Match.LostReport;
                if (linkedReport.Status != "Cancelled")
                {
                    linkedReport.Status = "Resolved";
                    linkedReport.UpdatedAt = now;
                }
                lostReportStatus = linkedReport.Status;
            }

            await _db.SaveChangesAsync();
            await transaction.CommitAsync();

            return new HandoverResponseDto
            {
                HandoverId = handover.HandoverId,
                ClaimId = handover.ClaimId,
                ItemStatus = claim.FoundItem.Status,
                LostReportStatus = lostReportStatus,
                HandedOverAt = now
            };
        }
        catch (AppException)
        {
            await transaction.RollbackAsync();
            throw;
        }
        catch (DbUpdateException)
        {
            await transaction.RollbackAsync();
            throw new AppException("Handover has already been recorded for this item.", StatusCodes.Status409Conflict);
        }
    }
}
