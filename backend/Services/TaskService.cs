using StudySphere.Api.DTOs.Tasks;
using StudySphere.Api.Exceptions;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Services;

public class TaskService(ITaskRepository taskRepository) : ITaskService
{
    public async Task<TaskResponseDto> CreateAsync(Guid userId, CreateTaskRequestDto request, CancellationToken cancellationToken = default)
    {
        var task = new TaskItem
        {
            UserId = userId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim(),
            IsCompleted = false,
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        await taskRepository.AddAsync(task, cancellationToken);
        await taskRepository.SaveChangesAsync(cancellationToken);
        return Map(task);
    }

    public async Task<IReadOnlyList<TaskResponseDto>> GetForUserAsync(Guid userId, bool? isCompleted, CancellationToken cancellationToken = default)
    {
        var tasks = await taskRepository.GetByUserIdAsync(userId, isCompleted, cancellationToken);
        return tasks.Select(Map).ToList();
    }

    public async Task<TaskResponseDto> UpdateStatusAsync(Guid userId, Guid taskId, UpdateTaskStatusRequestDto request, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(taskId, cancellationToken)
            ?? throw new NotFoundException("Task not found.");
        EnsureOwnership(task.UserId, userId);

        task.IsCompleted = request.IsCompleted;
        task.CompletedAtUtc = request.IsCompleted ? DateTime.UtcNow : null;
        task.UpdatedAtUtc = DateTime.UtcNow;
        await taskRepository.SaveChangesAsync(cancellationToken);
        return Map(task);
    }

    public async Task DeleteAsync(Guid userId, Guid taskId, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(taskId, cancellationToken)
            ?? throw new NotFoundException("Task not found.");
        EnsureOwnership(task.UserId, userId);

        taskRepository.Delete(task);
        await taskRepository.SaveChangesAsync(cancellationToken);
    }

    private static void EnsureOwnership(Guid ownerUserId, Guid currentUserId)
    {
        if (ownerUserId != currentUserId)
        {
            throw new ForbiddenException("You are not authorized to access this task.");
        }
    }

    private static TaskResponseDto Map(TaskItem task)
        => new()
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            IsCompleted = task.IsCompleted,
            CompletedAtUtc = task.CompletedAtUtc,
            CreatedAtUtc = task.CreatedAtUtc,
            UpdatedAtUtc = task.UpdatedAtUtc
        };
}
