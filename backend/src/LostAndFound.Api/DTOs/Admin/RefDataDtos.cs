using System.ComponentModel.DataAnnotations;

namespace LostAndFound.Api.DTOs.Admin;

public class CategoryDto
{
    public int CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateCategoryRequest
{
    [Required(ErrorMessage = "Name is required.")]
    [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters.")]
    public string Name { get; set; } = string.Empty;
}

public class UpdateCategoryRequest
{
    [Required(ErrorMessage = "Name is required.")]
    [MaxLength(100, ErrorMessage = "Name cannot exceed 100 characters.")]
    public string Name { get; set; } = string.Empty;

    public bool? IsActive { get; set; }
}

public class LocationDto
{
    public int LocationId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateLocationRequest
{
    [Required(ErrorMessage = "Name is required.")]
    [MaxLength(120, ErrorMessage = "Name cannot exceed 120 characters.")]
    public string Name { get; set; } = string.Empty;
}

public class UpdateLocationRequest
{
    [Required(ErrorMessage = "Name is required.")]
    [MaxLength(120, ErrorMessage = "Name cannot exceed 120 characters.")]
    public string Name { get; set; } = string.Empty;

    public bool? IsActive { get; set; }
}
