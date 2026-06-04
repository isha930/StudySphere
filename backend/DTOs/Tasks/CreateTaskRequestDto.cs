using System.ComponentModel.DataAnnotations;

namespace StudySphere.Api.DTOs.Tasks;

public class CreateTaskRequestDto
{
    [Required, MaxLength(200)]
    public string Title { get; init; } = string.Empty;

    [MaxLength(1_000)]
    public string? Description { get; init; }
}
