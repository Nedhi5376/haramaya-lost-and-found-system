// Entity: User
namespace LostAndFound.Api.Models;

public class User
{
    public int UserId { get; set; }
    public int RoleId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }

    public Role Role { get; set; } = null!;
    public ICollection<LostReport> LostReports { get; set; } = new List<LostReport>();
    public ICollection<FoundItem> FoundItemsReported { get; set; } = new List<FoundItem>();
    public ICollection<FoundItem> FoundItemsChecked { get; set; } = new List<FoundItem>();
    public ICollection<Match> MatchesCreated { get; set; } = new List<Match>();
    public ICollection<Claim> ClaimsSubmitted { get; set; } = new List<Claim>();
    public ICollection<Claim> ClaimsReviewed { get; set; } = new List<Claim>();
    public ICollection<Handover> HandoversRecorded { get; set; } = new List<Handover>();
}