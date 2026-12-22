// Entity: Claim
namespace LostAndFound.Api.Models;

public class Claim
{
    public int ClaimId { get; set; }
    public int FoundItemId { get; set; }
    public int ClaimantUserId { get; set; }
    public string ProofDescription { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";
    public DateTime SubmittedAt { get; set; }
    public int? ReviewedByUserId { get; set; }
    public DateTime? ReviewedAt { get; set; }
    public string? RejectionReason { get; set; }

    public FoundItem FoundItem { get; set; } = null!;
    public User ClaimantUser { get; set; } = null!;
    public User? ReviewedByUser { get; set; }
    public Handover? Handover { get; set; }
}