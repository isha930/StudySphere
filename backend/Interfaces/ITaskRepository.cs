using StudySphere.Api.Models;

namespace StudySphere.Api.Interfaces;

public interface ITaskRepository
{
    Task AddAsync(TaskItem task, CancellationToken cancellationToken = default);
    Task<TaskItem?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TaskItem>> GetByUserIdAsync(Guid userId, bool? isCompleted, CancellationToken cancellationToken = default);
    void Delete(TaskItem task);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
