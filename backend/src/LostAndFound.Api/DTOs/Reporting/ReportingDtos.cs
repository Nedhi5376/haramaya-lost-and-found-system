using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace LostAndFound.Api.DTOs.Reporting;

public class CreateLostReportRequest
{
    [Required]
    public int CategoryId { get; set; }

    [Required]
    public int LocationId { get; set; }

    [Required, MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public DateOnly DateLost { get; set; }

    public IFormFile? Photo { get; set; }
}

public class LostReportResponseDto
{
    public int LostReportId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateOnly DateLost { get; set; }
    public string? PhotoUrl { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CreateFoundItemRequest
{
    [Required]
    public int CategoryId { get; set; }

    [Required]
    public int LocationId { get; set; }

    [Required, MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(1000)]
    public string PublicDescription { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? PrivateDetails { get; set; }

    [Required]
    public DateOnly DateFound { get; set; }
}

public class FoundItemResponseDto
{
    public int FoundItemId { get; set; }
    public string ReferenceCode { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string PublicDescription { get; set; } = string.Empty;
    public DateOnly DateFound { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
