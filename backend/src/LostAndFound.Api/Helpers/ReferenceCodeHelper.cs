namespace LostAndFound.Api.Helpers;

public static class ReferenceCodeHelper
{
    public static string GenerateLostReportCode()
        => $"LR-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(0, 1_000_000):D6}";

    public static string GenerateFoundItemCode()
        => $"FI-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(0, 1_000_000):D6}";
}
