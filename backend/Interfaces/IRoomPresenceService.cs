namespace StudySphere.Api.Interfaces;

public interface IRoomPresenceService
{
    IReadOnlyList<string> Join(string roomId, string connectionId, string userLabel);
    IReadOnlyList<string> Leave(string roomId, string connectionId);
    IReadOnlyList<string> GetRoomsForConnection(string connectionId);
    IReadOnlyDictionary<string, IReadOnlyList<string>> RemoveConnection(string connectionId);
}
