using Microsoft.AspNetCore.Mvc;
using StudySphere.Api.Controllers.Base;
using StudySphere.Api.DTOs.Common;
using StudySphere.Api.DTOs.Tasks;
using StudySphere.Api.Interfaces;

namespace StudySphere.Api.Controllers;

[Route("api/[controller]")]
public class TasksController(ITaskService taskService) : AuthorizedApiController
{
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<TaskResponseDto>), StatusCodes.Status201Created)]
    public async Task<ActionResult<ApiResponse<TaskResponseDto>>> Create(
        [FromBody] CreateTaskRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var task = await taskService.CreateAsync(userId, request, cancellationToken);
        return CreatedAtAction(nameof(GetAll), ApiResponse<TaskResponseDto>.Ok(task, "Task created."));
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<TaskResponseDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<TaskResponseDto>>>> GetAll(
        [FromQuery] bool? isCompleted,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var tasks = await taskService.GetForUserAsync(userId, isCompleted, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<TaskResponseDto>>.Ok(tasks));
    }

    [HttpPatch("{taskId:guid}/status")]
    [ProducesResponseType(typeof(ApiResponse<TaskResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<TaskResponseDto>>> UpdateStatus(
        Guid taskId,
        [FromBody] UpdateTaskStatusRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var task = await taskService.UpdateStatusAsync(userId, taskId, request, cancellationToken);
        return Ok(ApiResponse<TaskResponseDto>.Ok(task, "Task status updated."));
    }

    [HttpDelete("{taskId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid taskId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        await taskService.DeleteAsync(userId, taskId, cancellationToken);
        return NoContent();
    }
}
