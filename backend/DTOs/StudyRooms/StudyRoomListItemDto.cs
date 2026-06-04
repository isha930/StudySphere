namespace StudySphere.Api.DTOs.StudyRooms;

public class StudyRoomListItemDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Description { get; init; }
    public Guid OwnerUserId { get; init; }
    public int MemberCount { get; init; }
    public bool IsMember { get; init; }
    public DateTime CreatedAtUtc { get; init; }
}
