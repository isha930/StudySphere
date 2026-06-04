using Microsoft.EntityFrameworkCore;
using StudySphere.Api.Data;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Repositories;

public class MessageRepository(AppDbContext dbContext) : IMessageRepository
{
    public async Task AddAsync(Message message, CancellationToken cancellationToken = default)
    {
        await dbContext.Messages.AddAsync(message, cancellationToken);
    }

    public async Task<IReadOnlyList<Message>> GetRoomMessagesAsync(Guid roomId, CancellationToken cancellationToken = default)
    {
        return await dbContext.Messages
            .Include(m => m.User)
            .Where(m => m.StudyRoomId == roomId)
            .OrderBy(m => m.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return dbContext.SaveChangesAsync(cancellationToken);
    }
}
