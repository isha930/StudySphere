using StudySphere.Api.DTOs.Messages;

namespace StudySphere.Api.Interfaces;

public interface IMessageService
{
    Task<MessageResponseDto> SendAsync(Guid userId, Guid roomId, SendMessageRequestDto request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<MessageResponseDto>> GetRoomMessagesAsync(Guid userId, Guid roomId, CancellationToken cancellationToken = default);
}
