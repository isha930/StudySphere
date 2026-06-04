using StudySphere.Api.DTOs.Messages;
using StudySphere.Api.Exceptions;
using StudySphere.Api.Interfaces;
using StudySphere.Api.Models;

namespace StudySphere.Api.Services;

public class MessageService(
    IMessageRepository messageRepository,
    IStudyRoomRepository studyRoomRepository) : IMessageService
{
    public async Task<MessageResponseDto> SendAsync(Guid userId, Guid roomId, SendMessageRequestDto request, CancellationToken cancellationToken = default)
    {
        await EnsureMembershipAsync(userId, roomId, cancellationToken);

        var message = new Message
        {
            StudyRoomId = roomId,
            UserId = userId,
            Content = request.Content.Trim(),
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        await messageRepository.AddAsync(message, cancellationToken);
        await messageRepository.SaveChangesAsync(cancellationToken);

        var roomMessages = await messageRepository.GetRoomMessagesAsync(roomId, cancellationToken);
        var created = roomMessages.LastOrDefault(m => m.Id == message.Id) ?? message;
        return Map(created, created.User?.FullName ?? string.Empty);
    }

    public async Task<IReadOnlyList<MessageResponseDto>> GetRoomMessagesAsync(Guid userId, Guid roomId, CancellationToken cancellationToken = default)
    {
        await EnsureMembershipAsync(userId, roomId, cancellationToken);
        var messages = await messageRepository.GetRoomMessagesAsync(roomId, cancellationToken);
        return messages.Select(m => Map(m, m.User.FullName)).ToList();
    }

    private async Task EnsureMembershipAsync(Guid userId, Guid roomId, CancellationToken cancellationToken)
    {
        var exists = await studyRoomRepository.GetByIdWithMembersAsync(roomId, cancellationToken);
        if (exists is null)
        {
            throw new NotFoundException("Study room not found.");
        }

        var isMember = exists.Members.Any(m => m.UserId == userId);
        if (!isMember)
        {
            throw new ForbiddenException("You need to join this room first.");
        }
    }

    private static MessageResponseDto Map(Message message, string userFullName)
        => new()
        {
            Id = message.Id,
            StudyRoomId = message.StudyRoomId,
            UserId = message.UserId,
            UserFullName = userFullName,
            Content = message.Content,
            CreatedAtUtc = message.CreatedAtUtc,
            UpdatedAtUtc = message.UpdatedAtUtc
        };
}
