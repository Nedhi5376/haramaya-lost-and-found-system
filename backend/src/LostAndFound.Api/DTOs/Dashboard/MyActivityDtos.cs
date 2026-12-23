namespace LostAndFound.Api.DTOs.Dashboard;

public class MyLostReportDto
{
    public int LostReportId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string LocationName { get; set; } = string.Empty;
    public DateOnly DateLost { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsMatched { get; set; }
    public string? MatchNotice { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class MyFoundReportDto
{
    public int FoundItemId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string LocationName { get; set; } = string.Empty;
    public DateOnly DateFound { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class MyClaimDto
{
    public int ClaimId { get; set; }
    public int FoundItemId { get; set; }
    public string FoundItemTitle { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public string? StorageBinCode { get; set; }
    public string? PickupInstructions { get; set; }
    public string? RejectionReason { get; set; }
}

public class MyActivityResponseDto
{
    public List<MyLostReportDto> LostReports { get; set; } = new();
    public List<MyFoundReportDto> FoundReports { get; set; } = new();
    public List<MyClaimDto> Claims { get; set; } = new();
}
