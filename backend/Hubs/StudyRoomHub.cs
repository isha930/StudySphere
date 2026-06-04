using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using StudySphere.Api.DTOs.Messages;
using StudySphere.Api.Exceptions;
using StudySphere.Api.Interfaces;

namespace StudySphere.Api.Hubs;

[Authorize]
public class StudyRoomHub(
    IStudyRoomRepository studyRoomRepository,
    IMessageService messageService,
    IRoomPresenceService roomPresenceService) : Hub
{
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var affectedRooms = roomPresenceService.RemoveConnection(Context.ConnectionId);
        foreach (var room in affectedRooms)
        {
            await Clients.Group(room.Key).SendAsync("OnlineUsersUpdated", room.Key, room.Value);
        }

        await base.OnDisconnectedAsync(exception);
    }

    public async Task JoinRoom(Guid roomId)
    {
        var userId = GetCurrentUserId();
        var isMember = await studyRoomRepository.IsMemberAsync(roomId, userId);
        if (!isMember)
        {
            throw new ForbiddenException("You must join this room before connecting.");
        }

        var roomKey = roomId.ToString();
        await Groups.AddToGroupAsync(Context.ConnectionId, roomKey);
        var users = roomPresenceService.Join(roomKey, Context.ConnectionId, GetUserLabel());
        await Clients.Group(roomKey).SendAsync("OnlineUsersUpdated", roomKey, users);
    }

    public async Task LeaveRoom(Guid roomId)
    {
        var roomKey = roomId.ToString();
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomKey);
        var users = roomPresenceService.Leave(roomKey, Context.ConnectionId);
        await Clients.Group(roomKey).SendAsync("OnlineUsersUpdated", roomKey, users);
    }

    public async Task SendMessage(Guid roomId, string content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            throw new BadRequestException("Message content cannot be empty.");
        }

        var userId = GetCurrentUserId();
        var response = await messageService.SendAsync(
            userId,
            roomId,
            new SendMessageRequestDto { Content = content },
            Context.ConnectionAborted);

        await Clients.Group(roomId.ToString()).SendAsync("MessageReceived", response);
    }

    public async Task SetTyping(Guid roomId, bool isTyping)
    {
        var userId = GetCurrentUserId();
        var isMember = await studyRoomRepository.IsMemberAsync(roomId, userId);
        if (!isMember)
        {
            throw new ForbiddenException("You must join this room first.");
        }

        await Clients.OthersInGroup(roomId.ToString()).SendAsync(
            "TypingUpdated",
            new
            {
                roomId,
                userId,
                user = GetUserLabel(),
                isTyping
            });
    }

    private Guid GetCurrentUserId()
    {
        var claim = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(claim, out var id) ? id : throw new UnauthorizedException("Invalid token.");
    }

    private string GetUserLabel()
    {
        return Context.User?.FindFirstValue(ClaimTypes.Email)
            ?? Context.User?.Identity?.Name
            ?? "Unknown";
    }
}
