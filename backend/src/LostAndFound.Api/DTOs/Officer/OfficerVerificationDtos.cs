namespace LostAndFound.Api.DTOs.Officer;

public class PendingFoundItemDto
{
    public int FoundItemId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int LocationId { get; set; }
    public string LocationName { get; set; } = string.Empty;
    public string PublicDescription { get; set; } = string.Empty;
    public string? PrivateDetails { get; set; }
    public DateOnly DateFound { get; set; }
    public string Status { get; set; } = string.Empty;
    public int FoundByUserId { get; set; }
    public string FoundByName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class VerifyFoundItemRequest
{
    public string? StorageBinCode { get; set; }
}

public class VerifyFoundItemResponseDto
{
    public int FoundItemId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string StorageBinCode { get; set; } = string.Empty;
    public int CheckedByUserId { get; set; }
    public DateTime CheckedAt { get; set; }
}

public class RejectFoundItemRequest
{
    public string? RejectionNote { get; set; }
}

public class RejectFoundItemResponseDto
{
    public int FoundItemId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string RejectionNote { get; set; } = string.Empty;
    public int CheckedByUserId { get; set; }
    public DateTime CheckedAt { get; set; }
}
