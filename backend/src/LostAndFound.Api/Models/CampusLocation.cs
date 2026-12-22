// Entity: CampusLocation
namespace LostAndFound.Api.Models;

public class CampusLocation
{
    public int LocationId { get; set; }
    public string LocationName { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }

    public ICollection<LostReport> LostReports { get; set; } = new List<LostReport>();
    public ICollection<FoundItem> FoundItems { get; set; } = new List<FoundItem>();
}