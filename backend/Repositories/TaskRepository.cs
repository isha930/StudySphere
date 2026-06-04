using Microsoft.EntityFrameworkCore;
using StudySphere.Api.Data;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Repositories;

public class TaskRepository(AppDbContext dbContext) : ITaskRepository
{
    public async Task AddAsync(TaskItem task, CancellationToken cancellationToken = default)
    {
        await dbContext.Tasks.AddAsync(task, cancellationToken);
    }

    public Task<TaskItem?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return dbContext.Tasks.FirstOrDefaultAsync(t => t.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<TaskItem>> GetByUserIdAsync(Guid userId, bool? isCompleted, CancellationToken cancellationToken = default)
    {
        var query = dbContext.Tasks.Where(t => t.UserId == userId);
        if (isCompleted.HasValue)
        {
            query = query.Where(t => t.IsCompleted == isCompleted.Value);
        }

        return await query
            .OrderByDescending(t => t.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public void Delete(TaskItem task)
    {
        dbContext.Tasks.Remove(task);
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return dbContext.SaveChangesAsync(cancellationToken);
    }
}
