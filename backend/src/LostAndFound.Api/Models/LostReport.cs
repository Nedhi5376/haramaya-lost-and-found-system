// Entity: LostReport
namespace LostAndFound.Api.Models;

public class LostReport
{
    public int LostReportId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public int ReporterUserId { get; set; }
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateOnly DateLost { get; set; }
    public string? PhotoPath { get; set; }
    public string? PhotoContentType { get; set; }
    public int? PhotoSizeBytes { get; set; }
    public string Status { get; set; } = "Open";
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public User ReporterUser { get; set; } = null!;
    public ItemCategory Category { get; set; } = null!;
    public CampusLocation Location { get; set; } = null!;
    public Match? Match { get; set; }
}