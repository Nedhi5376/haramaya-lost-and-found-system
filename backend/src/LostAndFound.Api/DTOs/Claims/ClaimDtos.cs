namespace LostAndFound.Api.DTOs.Claims;

public class CreateClaimRequest
{
    public int FoundItemId { get; set; }
    public string? ProofDescription { get; set; }
    public string? ContactPhone { get; set; }
}

public class ClaimSubmittedResponseDto
{
    public int ClaimId { get; set; }
    public int FoundItemId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
}
