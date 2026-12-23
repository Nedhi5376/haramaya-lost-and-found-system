using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Claims;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Models;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class ClaimService : IClaimService
{
    private readonly AppDbContext _db;

    public ClaimService(AppDbContext db) => _db = db;

    public async Task<ClaimSubmittedResponseDto> SubmitClaimAsync(int userId, CreateClaimRequest request)
    {
        var proof = request.ProofDescription?.Trim();
        if (string.IsNullOrWhiteSpace(proof) || proof.Length < 15)
            throw new AppException("Proof description must be at least 15 characters.", StatusCodes.Status400BadRequest);
        if (proof.Length > 1000)
            throw new AppException("Proof description cannot exceed 1000 characters.", StatusCodes.Status400BadRequest);

        var phone = request.ContactPhone?.Trim();
        if (string.IsNullOrWhiteSpace(phone))
            throw new AppException("Contact phone is required.", StatusCodes.Status400BadRequest);
        if (phone.Length > 25)
            throw new AppException("Contact phone cannot exceed 25 characters.", StatusCodes.Status400BadRequest);

        var foundItem = await _db.FoundItems
            .AsNoTracking()
            .FirstOrDefaultAsync(fi => fi.FoundItemId == request.FoundItemId);
        if (foundItem is null)
            throw new AppException("Found item not found.", StatusCodes.Status404NotFound);

        if (foundItem.Status != "Available")
            throw new AppException("Claims can only be submitted for available items.", StatusCodes.Status409Conflict);

        var hasActiveClaim = await _db.Claims.AnyAsync(c =>
            c.FoundItemId == request.FoundItemId &&
            c.ClaimantUserId == userId &&
            (c.Status == "Pending" || c.Status == "Approved"));

        if (hasActiveClaim)
            throw new AppException("You already have an active claim for this item.", StatusCodes.Status409Conflict);

        var claim = new Claim
        {
            FoundItemId = request.FoundItemId,
            ClaimantUserId = userId,
            ProofDescription = proof,
            ContactPhone = phone,
            Status = "Pending",
            SubmittedAt = DateTime.UtcNow
        };

        _db.Claims.Add(claim);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            throw new AppException("You already have an active claim for this item.", StatusCodes.Status409Conflict);
        }

        return new ClaimSubmittedResponseDto
        {
            ClaimId = claim.ClaimId,
            FoundItemId = claim.FoundItemId,
            Status = claim.Status,
            SubmittedAt = claim.SubmittedAt
        };
    }
}
