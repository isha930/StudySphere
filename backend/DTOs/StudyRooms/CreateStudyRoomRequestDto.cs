using System.ComponentModel.DataAnnotations;

namespace StudySphere.Api.DTOs.StudyRooms;

public class CreateStudyRoomRequestDto
{
    [Required, MaxLength(120)]
    public string Name { get; init; } = string.Empty;

    [MaxLength(1_000)]
    public string? Description { get; init; }
}
