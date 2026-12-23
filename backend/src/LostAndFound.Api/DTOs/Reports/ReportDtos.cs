namespace LostAndFound.Api.DTOs.Reports;

public class SummaryReportDto
{
    public int TotalLostReports { get; set; }
    public int TotalVerifiedFoundItems { get; set; }
    public int TotalReturnedItems { get; set; }
    public int TotalPendingItems { get; set; }
    public double RecoveryRatePercent { get; set; }
    public List<CategoryReportRowDto> ByCategory { get; set; } = new();
    public List<LocationReportRowDto> ByLocation { get; set; } = new();
    public List<AgingUnclaimedItemDto> AgingUnclaimedItems { get; set; } = new();
}

public class CategoryReportRowDto
{
    public string CategoryName { get; set; } = string.Empty;
    public int LostCount { get; set; }
    public int FoundCount { get; set; }
    public int ReturnedCount { get; set; }
}

public class LocationReportRowDto
{
    public string LocationName { get; set; } = string.Empty;
    public int LostCount { get; set; }
    public int FoundCount { get; set; }
    public int ReturnedCount { get; set; }
}

public class AgingUnclaimedItemDto
{
    public int FoundItemId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? StorageBinCode { get; set; }
    public DateOnly DateFound { get; set; }
    public int DaysSinceFound { get; set; }
}
