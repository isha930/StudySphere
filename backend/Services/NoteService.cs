using StudySphere.Api.DTOs.Notes;
using StudySphere.Api.Exceptions;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Services;

public class NoteService(INoteRepository noteRepository) : INoteService
{
    public async Task<NoteResponseDto> CreateAsync(Guid userId, CreateNoteRequestDto request, CancellationToken cancellationToken = default)
    {
        var note = new Note
        {
            UserId = userId,
            Title = request.Title.Trim(),
            Content = request.Content.Trim(),
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        await noteRepository.AddAsync(note, cancellationToken);
        await noteRepository.SaveChangesAsync(cancellationToken);
        return Map(note);
    }

    public async Task<IReadOnlyList<NoteResponseDto>> GetAllForUserAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var notes = await noteRepository.GetByUserIdAsync(userId, cancellationToken);
        return notes.Select(Map).ToList();
    }

    public async Task<NoteResponseDto> UpdateAsync(Guid userId, Guid noteId, UpdateNoteRequestDto request, CancellationToken cancellationToken = default)
    {
        var note = await noteRepository.GetByIdAsync(noteId, cancellationToken)
            ?? throw new NotFoundException("Note not found.");
        EnsureOwnership(note.UserId, userId);

        note.Title = request.Title.Trim();
        note.Content = request.Content.Trim();
        note.UpdatedAtUtc = DateTime.UtcNow;
        await noteRepository.SaveChangesAsync(cancellationToken);

        return Map(note);
    }

    public async Task DeleteAsync(Guid userId, Guid noteId, CancellationToken cancellationToken = default)
    {
        var note = await noteRepository.GetByIdAsync(noteId, cancellationToken)
            ?? throw new NotFoundException("Note not found.");
        EnsureOwnership(note.UserId, userId);

        noteRepository.Delete(note);
        await noteRepository.SaveChangesAsync(cancellationToken);
    }

    private static void EnsureOwnership(Guid ownerUserId, Guid currentUserId)
    {
        if (ownerUserId != currentUserId)
        {
            throw new ForbiddenException("You are not authorized to access this note.");
        }
    }

    private static NoteResponseDto Map(Note note)
        => new()
        {
            Id = note.Id,
            Title = note.Title,
            Content = note.Content,
            CreatedAtUtc = note.CreatedAtUtc,
            UpdatedAtUtc = note.UpdatedAtUtc
        };
}
