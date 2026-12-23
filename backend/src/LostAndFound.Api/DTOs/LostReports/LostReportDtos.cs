using System.ComponentModel.DataAnnotations;

namespace LostAndFound.Api.DTOs.LostReports;

public class UpdateLostReportRequest
{
    [Required(ErrorMessage = "Title is required.")]
    [MaxLength(100, ErrorMessage = "Title cannot exceed 100 characters.")]
    public string Title { get; set; } = string.Empty;

    [Required]
    public int CategoryId { get; set; }

    [Required]
    public int LocationId { get; set; }

    [Required]
    public DateOnly DateLost { get; set; }

    [Required(ErrorMessage = "Description is required.")]
    [MaxLength(1000, ErrorMessage = "Description cannot exceed 1000 characters.")]
    public string Description { get; set; } = string.Empty;
}

public class UpdatedLostReportResponseDto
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
    public DateTime UpdatedAt { get; set; }
}

public class CancelLostReportResponseDto
{
    public int LostReportId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; }
}
