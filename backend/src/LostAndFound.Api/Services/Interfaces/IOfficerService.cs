using LostAndFound.Api.DTOs.Officer;

namespace LostAndFound.Api.Services.Interfaces;

public interface IOfficerService
{
    Task<List<PendingFoundItemDto>> GetPendingFoundItemsAsync();
    Task<VerifyFoundItemResponseDto> VerifyFoundItemAsync(int foundItemId, int officerUserId, VerifyFoundItemRequest request);
    Task<RejectFoundItemResponseDto> RejectFoundItemAsync(int foundItemId, int officerUserId, RejectFoundItemRequest request);

    Task<List<SuggestedMatchDto>> GetSuggestedMatchesAsync(int foundItemId);
    Task<MatchResponseDto> ConfirmMatchAsync(int officerUserId, ConfirmMatchRequest request);

    Task<List<PendingClaimReviewDto>> GetPendingClaimsAsync();
    Task<ApproveClaimResponseDto> ApproveClaimAsync(int claimId, int officerUserId);
    Task<RejectClaimResponseDto> RejectClaimAsync(int claimId, int officerUserId, RejectClaimRequest request);

    Task<HandoverResponseDto> RecordHandoverAsync(int officerUserId, RecordHandoverRequest request);
}
