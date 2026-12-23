using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.FoundItems;

namespace LostAndFound.Api.Services.Interfaces;

public interface IFoundItemService
{
    Task<PagedResult<PublicFoundItemDto>> SearchAvailableAsync(FoundItemSearchQuery query);
}
