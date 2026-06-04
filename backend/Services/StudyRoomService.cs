using StudySphere.Api.DTOs.StudyRooms;
using StudySphere.Api.Exceptions;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Services;

public class StudyRoomService(IStudyRoomRepository studyRoomRepository) : IStudyRoomService
{
    public async Task<IReadOnlyList<StudyRoomListItemDto>> GetRoomsAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var rooms = await studyRoomRepository.GetAllWithMembersAsync(cancellationToken);
        return rooms.Select(room => new StudyRoomListItemDto
        {
            Id = room.Id,
            Name = room.Name,
            Description = room.Description,
            OwnerUserId = room.OwnerUserId,
            MemberCount = room.Members.Count,
            IsMember = room.Members.Any(m => m.UserId == userId),
            CreatedAtUtc = room.CreatedAtUtc
        }).ToList();
    }

    public async Task<StudyRoomResponseDto> CreateAsync(Guid userId, CreateStudyRoomRequestDto request, CancellationToken cancellationToken = default)
    {
        var room = new StudyRoom
        {
            OwnerUserId = userId,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        await studyRoomRepository.AddAsync(room, cancellationToken);
        await studyRoomRepository.AddMemberAsync(new StudyRoomMember
        {
            StudyRoomId = room.Id,
            UserId = userId,
            JoinedAtUtc = DateTime.UtcNow
        }, cancellationToken);

        await studyRoomRepository.SaveChangesAsync(cancellationToken);
        var created = await studyRoomRepository.GetByIdWithMembersAsync(room.Id, cancellationToken)
            ?? throw new NotFoundException("Study room not found.");
        return Map(created);
    }

    public async Task<StudyRoomResponseDto> JoinAsync(Guid userId, Guid roomId, CancellationToken cancellationToken = default)
    {
        var room = await studyRoomRepository.GetByIdWithMembersAsync(roomId, cancellationToken)
            ?? throw new NotFoundException("Study room not found.");

        var isMember = room.Members.Any(m => m.UserId == userId);
        if (!isMember)
        {
            await studyRoomRepository.AddMemberAsync(new StudyRoomMember
            {
                StudyRoomId = roomId,
                UserId = userId,
                JoinedAtUtc = DateTime.UtcNow
            }, cancellationToken);
            await studyRoomRepository.SaveChangesAsync(cancellationToken);
            room = await studyRoomRepository.GetByIdWithMembersAsync(roomId, cancellationToken)
                ?? throw new NotFoundException("Study room not found.");
        }

        return Map(room);
    }

    public async Task<StudyRoomResponseDto> GetDetailsAsync(Guid userId, Guid roomId, CancellationToken cancellationToken = default)
    {
        var room = await studyRoomRepository.GetByIdWithMembersAsync(roomId, cancellationToken)
            ?? throw new NotFoundException("Study room not found.");

        var isMember = room.Members.Any(m => m.UserId == userId);
        if (!isMember)
        {
            throw new ForbiddenException("You need to join this room first.");
        }

        return Map(room);
    }

    private static StudyRoomResponseDto Map(StudyRoom room)
        => new()
        {
            Id = room.Id,
            Name = room.Name,
            Description = room.Description,
            OwnerUserId = room.OwnerUserId,
            MemberCount = room.Members.Count,
            CreatedAtUtc = room.CreatedAtUtc,
            UpdatedAtUtc = room.UpdatedAtUtc
        };
}
