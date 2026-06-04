namespace StudySphere.Api.Models;

public class StudyRoomMember
{
    public Guid StudyRoomId { get; set; }
    public Guid UserId { get; set; }
    public DateTime JoinedAtUtc { get; set; } = DateTime.UtcNow;

    public StudyRoom StudyRoom { get; set; } = default!;
    public AppUser User { get; set; } = default!;
}
