using Microsoft.AspNetCore.Mvc;
using StudySphere.Api.Controllers.Base;
using StudySphere.Api.DTOs.Common;
using StudySphere.Api.DTOs.StudyRooms;
using StudySphere.Api.Interfaces;

namespace StudySphere.Api.Controllers;

[Route("api/[controller]")]
public class StudyRoomsController(IStudyRoomService studyRoomService) : AuthorizedApiController
{
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<StudyRoomListItemDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<StudyRoomListItemDto>>>> GetRooms(CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var rooms = await studyRoomService.GetRoomsAsync(userId, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<StudyRoomListItemDto>>.Ok(rooms));
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<StudyRoomResponseDto>), StatusCodes.Status201Created)]
    public async Task<ActionResult<ApiResponse<StudyRoomResponseDto>>> Create(
        [FromBody] CreateStudyRoomRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var room = await studyRoomService.CreateAsync(userId, request, cancellationToken);
        return CreatedAtAction(nameof(GetDetails), new { roomId = room.Id }, ApiResponse<StudyRoomResponseDto>.Ok(room, "Study room created."));
    }

    [HttpPost("{roomId:guid}/join")]
    [ProducesResponseType(typeof(ApiResponse<StudyRoomResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<StudyRoomResponseDto>>> Join(Guid roomId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var room = await studyRoomService.JoinAsync(userId, roomId, cancellationToken);
        return Ok(ApiResponse<StudyRoomResponseDto>.Ok(room, "Joined study room."));
    }

    [HttpGet("{roomId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<StudyRoomResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<StudyRoomResponseDto>>> GetDetails(Guid roomId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var room = await studyRoomService.GetDetailsAsync(userId, roomId, cancellationToken);
        return Ok(ApiResponse<StudyRoomResponseDto>.Ok(room));
    }
}
