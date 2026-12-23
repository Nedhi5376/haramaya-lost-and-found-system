namespace LostAndFound.Api.DTOs.FoundItems;

public class FoundItemSearchQuery
{
    public string? Keyword { get; set; }
    public int? CategoryId { get; set; }
    public int? LocationId { get; set; }
    public DateOnly? FromDate { get; set; }
    public DateOnly? ToDate { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
}

public class PublicFoundItemDto
{
    public int FoundItemId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string LocationName { get; set; } = string.Empty;
    public string PublicDescription { get; set; } = string.Empty;
    public DateOnly DateFound { get; set; }
    public string Status { get; set; } = string.Empty;
}
