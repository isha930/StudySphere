using System.ComponentModel.DataAnnotations;

namespace StudySphere.Api.DTOs.Notes;

public class CreateNoteRequestDto
{
    [Required, MaxLength(200)]
    public string Title { get; init; } = string.Empty;

    [Required, MaxLength(10_000)]
    public string Content { get; init; } = string.Empty;
}
