namespace LostAndFound.Api.DTOs.Officer;

public class SuggestedMatchDto
{
    public int LostReportId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int LocationId { get; set; }
    public string LocationName { get; set; } = string.Empty;
    public DateOnly DateLost { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool CategoryMatches { get; set; }
    public bool LocationMatches { get; set; }
    public int DateDifferenceDays { get; set; }
    public int MatchScore { get; set; }
}

public class ConfirmMatchRequest
{
    public int LostReportId { get; set; }
    public int FoundItemId { get; set; }
}

public class MatchResponseDto
{
    public int MatchId { get; set; }
    public int LostReportId { get; set; }
    public int FoundItemId { get; set; }
    public string LostReportStatus { get; set; } = string.Empty;
    public DateTime MatchedAt { get; set; }
}

public class PendingClaimReviewDto
{
    public int ClaimId { get; set; }
    public int FoundItemId { get; set; }
    public string FoundItemReferenceCode { get; set; } = string.Empty;
    public string FoundItemTitle { get; set; } = string.Empty;
    public string PublicDescription { get; set; } = string.Empty;
    public string? PrivateDetails { get; set; }
    public string? StorageBinCode { get; set; }
    public int ClaimantUserId { get; set; }
    public string ClaimantName { get; set; } = string.Empty;
    public string ClaimantEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public string ProofDescription { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
}

public class ApproveClaimResponseDto
{
    public int ClaimId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string ItemStatus { get; set; } = string.Empty;
    public int AutoRejectedCount { get; set; }
    public DateTime ReviewedAt { get; set; }
}

public class RejectClaimRequest
{
    public string? RejectionReason { get; set; }
}

public class RejectClaimResponseDto
{
    public int ClaimId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string RejectionReason { get; set; } = string.Empty;
    public DateTime ReviewedAt { get; set; }
}

public class RecordHandoverRequest
{
    public int ClaimId { get; set; }
    public string? IdDocumentType { get; set; }
    public string? IdDocumentNumber { get; set; }
    public string? Notes { get; set; }
}

public class HandoverResponseDto
{
    public int HandoverId { get; set; }
    public int ClaimId { get; set; }
    public string ItemStatus { get; set; } = string.Empty;
    public string? LostReportStatus { get; set; }
    public DateTime HandedOverAt { get; set; }
}
