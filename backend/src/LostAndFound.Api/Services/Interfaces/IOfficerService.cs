using LostAndFound.Api.DTOs.Officer;

namespace LostAndFound.Api.Services.Interfaces;

public interface IOfficerService
{
    Task<List<PendingFoundItemDto>> GetPendingFoundItemsAsync();
    Task<VerifyFoundItemResponseDto> VerifyFoundItemAsync(int foundItemId, int officerUserId, VerifyFoundItemRequest request);
    Task<RejectFoundItemResponseDto> RejectFoundItemAsync(int foundItemId, int officerUserId, RejectFoundItemRequest request);
}
