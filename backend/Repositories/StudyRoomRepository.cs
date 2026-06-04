using Microsoft.EntityFrameworkCore;
using StudySphere.Api.Data;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Repositories;

public class StudyRoomRepository(AppDbContext dbContext) : IStudyRoomRepository
{
    public async Task AddAsync(StudyRoom room, CancellationToken cancellationToken = default)
    {
        await dbContext.StudyRooms.AddAsync(room, cancellationToken);
    }

    public Task<StudyRoom?> GetByIdWithMembersAsync(Guid roomId, CancellationToken cancellationToken = default)
    {
        return dbContext.StudyRooms
            .Include(r => r.Members)
            .FirstOrDefaultAsync(r => r.Id == roomId, cancellationToken);
    }

    public async Task<IReadOnlyList<StudyRoom>> GetAllWithMembersAsync(CancellationToken cancellationToken = default)
    {
        return await dbContext.StudyRooms
            .Include(r => r.Members)
            .OrderByDescending(r => r.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> IsMemberAsync(Guid roomId, Guid userId, CancellationToken cancellationToken = default)
    {
        return dbContext.StudyRoomMembers.AnyAsync(m => m.StudyRoomId == roomId && m.UserId == userId, cancellationToken);
    }

    public async Task AddMemberAsync(StudyRoomMember member, CancellationToken cancellationToken = default)
    {
        await dbContext.StudyRoomMembers.AddAsync(member, cancellationToken);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return dbContext.SaveChangesAsync(cancellationToken);
    }
}
