namespace StudySphere.Api.Models;

public class StudyRoom
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid OwnerUserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public AppUser OwnerUser { get; set; } = default!;
    public ICollection<StudyRoomMember> Members { get; set; } = new List<StudyRoomMember>();
    public ICollection<Message> Messages { get; set; } = new List<Message>();
}
