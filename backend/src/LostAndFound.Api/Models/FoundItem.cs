// Entity: FoundItem
namespace LostAndFound.Api.Models;

public class FoundItem
{
    public int FoundItemId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public int FoundByUserId { get; set; }
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string PublicDescription { get; set; } = string.Empty;
    public string? PrivateDetails { get; set; }
    public DateOnly DateFound { get; set; }
    public string Status { get; set; } = "Pending Verification";
    public string? StorageBinCode { get; set; }
    public int? CheckedByUserId { get; set; }
    public DateTime? CheckedAt { get; set; }
    public string? RejectionNote { get; set; }
    public DateTime CreatedAt { get; set; }

    public User FoundByUser { get; set; } = null!;
    public User? CheckedByUser { get; set; }
    public ItemCategory Category { get; set; } = null!;
    public CampusLocation Location { get; set; } = null!;
    public Match? Match { get; set; }
    public ICollection<Claim> Claims { get; set; } = new List<Claim>();
}