using Microsoft.AspNetCore.Mvc;
using StudySphere.Api.Controllers.Base;
using StudySphere.Api.DTOs.Common;
using StudySphere.Api.DTOs.Messages;
using StudySphere.Api.Interfaces;

namespace StudySphere.Api.Controllers;

[Route("api/study-rooms/{roomId:guid}/messages")]
public class MessagesController(IMessageService messageService) : AuthorizedApiController
{
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<MessageResponseDto>), StatusCodes.Status201Created)]
    public async Task<ActionResult<ApiResponse<MessageResponseDto>>> Send(
        Guid roomId,
        [FromBody] SendMessageRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var message = await messageService.SendAsync(userId, roomId, request, cancellationToken);
        return Created(string.Empty, ApiResponse<MessageResponseDto>.Ok(message, "Message sent."));
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<MessageResponseDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<MessageResponseDto>>>> GetAll(
        Guid roomId,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var messages = await messageService.GetRoomMessagesAsync(userId, roomId, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<MessageResponseDto>>.Ok(messages));
    }
}
