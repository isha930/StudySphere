using StudySphere.Api.DTOs.Tasks;

namespace StudySphere.Api.Interfaces;

public interface ITaskService
{
    Task<TaskResponseDto> CreateAsync(Guid userId, CreateTaskRequestDto request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<TaskResponseDto>> GetForUserAsync(Guid userId, bool? isCompleted, CancellationToken cancellationToken = default);
    Task<TaskResponseDto> UpdateStatusAsync(Guid userId, Guid taskId, UpdateTaskStatusRequestDto request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid userId, Guid taskId, CancellationToken cancellationToken = default);
}
