using Microsoft.EntityFrameworkCore;
using StudySphere.Api.Data;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Repositories;

public class NoteRepository(AppDbContext dbContext) : INoteRepository
{
    public async Task AddAsync(Note note, CancellationToken cancellationToken = default)
    {
        await dbContext.Notes.AddAsync(note, cancellationToken);
    }

    public async Task<IReadOnlyList<Note>> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await dbContext.Notes
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.UpdatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public Task<Note?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return dbContext.Notes.FirstOrDefaultAsync(n => n.Id == id, cancellationToken);
    }

    public void Delete(Note note)
    {
        dbContext.Notes.Remove(note);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return dbContext.SaveChangesAsync(cancellationToken);
    }
}
