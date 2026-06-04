using StudySphere.Api.Models;

namespace StudySphere.Api.Interfaces;

public interface INoteRepository
{
    Task AddAsync(Note note, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Note>> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<Note?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    void Delete(Note note);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
