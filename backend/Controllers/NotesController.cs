using Microsoft.AspNetCore.Mvc;
using StudySphere.Api.Controllers.Base;
using StudySphere.Api.DTOs.Common;
using StudySphere.Api.DTOs.Notes;
using StudySphere.Api.Interfaces;

namespace StudySphere.Api.Controllers;

[Route("api/[controller]")]
public class NotesController(INoteService noteService) : AuthorizedApiController
{
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<NoteResponseDto>), StatusCodes.Status201Created)]
    public async Task<ActionResult<ApiResponse<NoteResponseDto>>> Create(
        [FromBody] CreateNoteRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var note = await noteService.CreateAsync(userId, request, cancellationToken);
        return CreatedAtAction(nameof(GetAll), ApiResponse<NoteResponseDto>.Ok(note, "Note created."));
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<NoteResponseDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<NoteResponseDto>>>> GetAll(CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var notes = await noteService.GetAllForUserAsync(userId, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<NoteResponseDto>>.Ok(notes));
    }

    [HttpPut("{noteId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<NoteResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<NoteResponseDto>>> Update(
        Guid noteId,
        [FromBody] UpdateNoteRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        var note = await noteService.UpdateAsync(userId, noteId, request, cancellationToken);
        return Ok(ApiResponse<NoteResponseDto>.Ok(note, "Note updated."));
    }

    [HttpDelete("{noteId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Delete(Guid noteId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        await noteService.DeleteAsync(userId, noteId, cancellationToken);
        return NoContent();
    }
}
