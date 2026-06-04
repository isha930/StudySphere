using StudySphere.Api.Models;

namespace StudySphere.Api.Interfaces;

public interface IStudyRoomRepository
{
    Task AddAsync(StudyRoom room, CancellationToken cancellationToken = default);
    Task<StudyRoom?> GetByIdWithMembersAsync(Guid roomId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<StudyRoom>> GetAllWithMembersAsync(CancellationToken cancellationToken = default);
    Task<bool> IsMemberAsync(Guid roomId, Guid userId, CancellationToken cancellationToken = default);
    Task AddMemberAsync(StudyRoomMember member, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
