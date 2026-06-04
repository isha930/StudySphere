using StudySphere.Api.Interfaces;

namespace StudySphere.Api.Services;

public class RoomPresenceService : IRoomPresenceService
{
    private readonly object _sync = new();
    private readonly Dictionary<string, Dictionary<string, string>> _roomConnections = new();
    private readonly Dictionary<string, HashSet<string>> _connectionRooms = new();

    public IReadOnlyList<string> Join(string roomId, string connectionId, string userLabel)
    {
        lock (_sync)
        {
            if (!_roomConnections.TryGetValue(roomId, out var room))
            {
                room = new Dictionary<string, string>(StringComparer.Ordinal);
                _roomConnections[roomId] = room;
            }
            room[connectionId] = userLabel;

            if (!_connectionRooms.TryGetValue(connectionId, out var rooms))
            {
                rooms = new HashSet<string>(StringComparer.Ordinal);
                _connectionRooms[connectionId] = rooms;
            }
            rooms.Add(roomId);

            return room.Values.Distinct(StringComparer.OrdinalIgnoreCase).OrderBy(x => x).ToList();
        }
    }

    public IReadOnlyList<string> Leave(string roomId, string connectionId)
    {
        lock (_sync)
        {
            if (_roomConnections.TryGetValue(roomId, out var room))
            {
                room.Remove(connectionId);
                if (room.Count == 0)
                {
                    _roomConnections.Remove(roomId);
                }
            }

            if (_connectionRooms.TryGetValue(connectionId, out var rooms))
            {
                rooms.Remove(roomId);
                if (rooms.Count == 0)
                {
                    _connectionRooms.Remove(connectionId);
                }
            }

            return _roomConnections.TryGetValue(roomId, out var active)
                ? active.Values.Distinct(StringComparer.OrdinalIgnoreCase).OrderBy(x => x).ToList()
                : [];
        }
    }

    public IReadOnlyList<string> GetRoomsForConnection(string connectionId)
    {
        lock (_sync)
        {
            return _connectionRooms.TryGetValue(connectionId, out var rooms)
                ? rooms.ToList()
                : [];
        }
    }

    public IReadOnlyDictionary<string, IReadOnlyList<string>> RemoveConnection(string connectionId)
    {
        lock (_sync)
        {
            var result = new Dictionary<string, IReadOnlyList<string>>(StringComparer.Ordinal);
            var rooms = GetRoomsForConnection(connectionId);
            foreach (var roomId in rooms)
            {
                result[roomId] = Leave(roomId, connectionId);
            }
            _connectionRooms.Remove(connectionId);
            return result;
        }
    }
}
