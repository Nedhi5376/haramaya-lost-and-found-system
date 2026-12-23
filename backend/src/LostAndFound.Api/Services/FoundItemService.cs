using LostAndFound.Api.Data;
using LostAndFound.Api.DTOs.Common;
using LostAndFound.Api.DTOs.FoundItems;
using LostAndFound.Api.Helpers;
using LostAndFound.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LostAndFound.Api.Services;

public class FoundItemService : IFoundItemService
{
    private readonly AppDbContext _db;

    public FoundItemService(AppDbContext db) => _db = db;

    public async Task<PagedResult<PublicFoundItemDto>> SearchAvailableAsync(FoundItemSearchQuery query)
    {
        if (query.FromDate.HasValue && query.ToDate.HasValue && query.FromDate.Value > query.ToDate.Value)
            throw new AppException("Start date must be on or before end date.", StatusCodes.Status400BadRequest);

        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize < 1 ? 12 : Math.Min(query.PageSize, 100);

        var itemsQuery = _db.FoundItems
            .AsNoTracking()
            .Where(fi => fi.Status == "Available");

        if (!string.IsNullOrWhiteSpace(query.Keyword))
        {
            var keyword = query.Keyword.Trim().ToLowerInvariant();
            itemsQuery = itemsQuery.Where(fi =>
                fi.Title.ToLower().Contains(keyword) ||
                fi.PublicDescription.ToLower().Contains(keyword) ||
                fi.ReferenceCode.ToLower().Contains(keyword));
        }

        if (query.CategoryId.HasValue)
            itemsQuery = itemsQuery.Where(fi => fi.CategoryId == query.CategoryId.Value);

        if (query.LocationId.HasValue)
            itemsQuery = itemsQuery.Where(fi => fi.LocationId == query.LocationId.Value);

        if (query.FromDate.HasValue)
            itemsQuery = itemsQuery.Where(fi => fi.DateFound >= query.FromDate.Value);

        if (query.ToDate.HasValue)
            itemsQuery = itemsQuery.Where(fi => fi.DateFound <= query.ToDate.Value);

        var totalCount = await itemsQuery.CountAsync();

        var items = await itemsQuery
            .OrderByDescending(fi => fi.DateFound)
            .ThenByDescending(fi => fi.FoundItemId)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(fi => new PublicFoundItemDto
            {
                FoundItemId = fi.FoundItemId,
                ReferenceCode = fi.ReferenceCode,
                Title = fi.Title,
                CategoryName = fi.Category.CategoryName,
                LocationName = fi.Location.LocationName,
                PublicDescription = fi.PublicDescription,
                DateFound = fi.DateFound,
                Status = fi.Status
            })
            .ToListAsync();

        return new PagedResult<PublicFoundItemDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }
}
