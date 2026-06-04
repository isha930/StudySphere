using System.ComponentModel.DataAnnotations;

namespace StudySphere.Api.DTOs.Messages;

public class SendMessageRequestDto
{
    [Required, MaxLength(2_000)]
    public string Content { get; init; } = string.Empty;
}
