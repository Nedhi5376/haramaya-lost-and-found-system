// Entity: Match
namespace LostAndFound.Api.Models;

public class Match
{
    public int MatchId { get; set; }
    public int LostReportId { get; set; }
    public int FoundItemId { get; set; }
    public int MatchedByUserId { get; set; }
    public DateTime MatchedAt { get; set; }

    public LostReport LostReport { get; set; } = null!;
    public FoundItem FoundItem { get; set; } = null!;
    public User MatchedByUser { get; set; } = null!;
}