using StudySphere.Api.DTOs.StudyRooms;

namespace StudySphere.Api.Interfaces;

public interface IStudyRoomService
{
    Task<StudyRoomResponseDto> CreateAsync(Guid userId, CreateStudyRoomRequestDto request, CancellationToken cancellationToken = default);
    Task<StudyRoomResponseDto> JoinAsync(Guid userId, Guid roomId, CancellationToken cancellationToken = default);
    Task<StudyRoomResponseDto> GetDetailsAsync(Guid userId, Guid roomId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<StudyRoomListItemDto>> GetRoomsAsync(Guid userId, CancellationToken cancellationToken = default);
}
