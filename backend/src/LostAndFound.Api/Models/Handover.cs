// Entity: Handover
namespace LostAndFound.Api.Models;

public class Handover
{
    public int HandoverId { get; set; }
    public int ClaimId { get; set; }
    public int HandedByUserId { get; set; }
    public string IdDocumentType { get; set; } = string.Empty;
    public string IdDocumentNumber { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime HandedOverAt { get; set; }

    public Claim Claim { get; set; } = null!;
    public User HandedByUser { get; set; } = null!;
}