namespace StudySphere.Api.DTOs.Messages;

public class MessageResponseDto
{
    public Guid Id { get; init; }
    public Guid StudyRoomId { get; init; }
    public Guid UserId { get; init; }
    public string UserFullName { get; init; } = string.Empty;
    public string Content { get; init; } = string.Empty;
    public DateTime CreatedAtUtc { get; init; }
    public DateTime UpdatedAtUtc { get; init; }
}
