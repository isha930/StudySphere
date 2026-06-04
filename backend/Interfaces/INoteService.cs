using StudySphere.Api.DTOs.Notes;

namespace StudySphere.Api.Interfaces;

public interface INoteService
{
    Task<NoteResponseDto> CreateAsync(Guid userId, CreateNoteRequestDto request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<NoteResponseDto>> GetAllForUserAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<NoteResponseDto> UpdateAsync(Guid userId, Guid noteId, UpdateNoteRequestDto request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid userId, Guid noteId, CancellationToken cancellationToken = default);
}
