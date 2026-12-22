// Entity: ItemCategory
namespace LostAndFound.Api.Models;

public class ItemCategory
{
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }

    public ICollection<LostReport> LostReports { get; set; } = new List<LostReport>();
    public ICollection<FoundItem> FoundItems { get; set; } = new List<FoundItem>();
}