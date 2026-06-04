import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Plus, Send, Users } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCreateStudyRoom, useJoinStudyRoom, useRoomMessagesQuery, useSendRealtimeMessage, useStudyRoomsQuery } from "@/hooks/use-study-rooms";
import { queryKeys } from "@/lib/query-keys";
import { useAuthStore } from "@/store/auth-store";
import { studyRoomSocket } from "@/services/signalr/study-room-socket";
import type { Message } from "@/types/study-room";

export function StudyRoomsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const roomsQuery = useStudyRoomsQuery();
  const createRoomMutation = useCreateStudyRoom();
  const joinRoomMutation = useJoinStudyRoom();
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const messagesQuery = useRoomMessagesQuery(selectedRoomId);
  const sendMutation = useSendRealtimeMessage(selectedRoomId);

  const [createOpen, setCreateOpen] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [roomDescription, setRoomDescription] = useState("");
  const [draft, setDraft] = useState("");
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  const rooms = roomsQuery.data ?? [];
  const selectedRoom = useMemo(() => rooms.find((r) => r.id === selectedRoomId) ?? null, [rooms, selectedRoomId]);
  const messages = messagesQuery.data ?? [];

  useEffect(() => {
    let active = true;
    void studyRoomSocket.connect().catch(() => {
      toast.error("Realtime connection failed.");
    });

    studyRoomSocket.onMessage((message) => {
      if (!active) return;
      queryClient.setQueryData<Message[]>(queryKeys.roomMessages(message.studyRoomId), (old = []) => [...old, message]);
    });
    studyRoomSocket.onUsers((roomId, users) => {
      if (!active || roomId !== selectedRoomId) return;
      setOnlineUsers(users);
    });
    studyRoomSocket.onTyping((payload) => {
      if (!active || payload.roomId !== selectedRoomId) return;
      if (payload.user === user?.email || payload.user === user?.fullName) return;
      setTypingUsers((prev) => {
        if (payload.isTyping) {
          return prev.includes(payload.user) ? prev : [...prev, payload.user];
        }
        return prev.filter((u) => u !== payload.user);
      });
    });

    return () => {
      active = false;
      void studyRoomSocket.disconnect();
    };
  }, [queryClient, selectedRoomId, user?.email, user?.fullName]);

  useEffect(() => {
    if (!selectedRoomId) return;
    const room = rooms.find((r) => r.id === selectedRoomId);
    if (!room?.isMember) return;

    setTypingUsers([]);
    void studyRoomSocket.joinRoom(selectedRoomId).catch(() => {
      toast.error("Failed to join realtime room.");
    });

    return () => {
      void studyRoomSocket.leaveRoom(selectedRoomId);
    };
  }, [selectedRoomId, rooms]);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const handleCreateRoom = async () => {
    if (!roomName.trim()) {
      toast.error("Room name is required.");
      return;
    }
    try {
      await createRoomMutation.mutateAsync({ name: roomName.trim(), description: roomDescription.trim() || undefined });
      toast.success("Study room created.");
      setCreateOpen(false);
      setRoomName("");
      setRoomDescription("");
    } catch {
      toast.error("Failed to create room.");
    }
  };

  const handleJoin = async (roomId: string) => {
    try {
      await joinRoomMutation.mutateAsync(roomId);
      toast.success("Joined room.");
      setSelectedRoomId(roomId);
    } catch {
      toast.error("Failed to join room.");
    }
  };

  const handleSend = async () => {
    if (!selectedRoomId || !draft.trim()) return;
    const value = draft.trim();
    setDraft("");
    try {
      await sendMutation.mutateAsync(value);
      await studyRoomSocket.setTyping(selectedRoomId, false);
    } catch {
      toast.error("Failed to send message.");
      setDraft(value);
    }
  };

  const handleTyping = (value: string) => {
    setDraft(value);
    if (!selectedRoomId) return;
    void studyRoomSocket.setTyping(selectedRoomId, value.length > 0);

    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = window.setTimeout(() => {
      void studyRoomSocket.setTyping(selectedRoomId, false);
    }, 1000);
  };

  return (
    <div className="grid min-h-[78vh] gap-4 lg:grid-cols-[300px_1fr_260px]">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Study Rooms</CardTitle>
              <CardDescription>Collaborative spaces</CardDescription>
            </div>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="h-[68vh] overflow-auto p-2">
          {roomsQuery.isLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <p className="p-4 text-sm text-slate-400">No rooms yet. Create your first room.</p>
          ) : (
            <div className="space-y-2">
              {rooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                    selectedRoomId === room.id ? "border-cyan-400/50 bg-cyan-500/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium text-slate-100">{room.name}</p>
                    <span className="text-xs text-slate-400">{room.memberCount}</span>
                  </div>
                  <p className="line-clamp-1 text-xs text-slate-400">{room.description || "No description"}</p>
                  {!room.isMember ? (
                    <Button
                      size="sm"
                      className="mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleJoin(room.id);
                      }}
                    >
                      Join
                    </Button>
                  ) : (
                    <span className="mt-2 inline-block text-xs text-cyan-300">Joined</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="flex min-h-[68vh] flex-col overflow-hidden">
        <CardHeader className="border-b border-white/10">
          <CardTitle>{selectedRoom?.name ?? "Select a room"}</CardTitle>
          <CardDescription>{selectedRoom?.description ?? "Choose a room to start chatting"}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col p-0">
          {!selectedRoom ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400">Select a room from the left panel.</div>
          ) : !selectedRoom.isMember ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400">Join this room to view and send messages.</div>
          ) : (
            <>
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-auto p-4">
                {messagesQuery.isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
                ) : messages.length === 0 ? (
                  <p className="text-sm text-slate-400">No messages yet. Say hello.</p>
                ) : (
                  messages.map((msg) => {
                    const mine = msg.userId === user?.id || msg.userFullName === "You";
                    return (
                      <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${mine ? "bg-cyan-500/20 text-cyan-100" : "bg-white/10 text-slate-200"}`}>
                          <p className="mb-1 text-xs text-slate-400">{mine ? "You" : msg.userFullName}</p>
                          <p className="text-sm">{msg.content}</p>
                          <p className="mt-1 text-[11px] text-slate-500">{new Date(msg.createdAtUtc).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                {typingUsers.length > 0 ? <p className="text-xs text-cyan-300">{typingUsers.join(", ")} typing...</p> : null}
              </div>
              <div className="border-t border-white/10 p-3">
                <div className="flex gap-2">
                  <Input
                    value={draft}
                    onChange={(e) => handleTyping(e.target.value)}
                    placeholder="Message the room..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                  />
                  <Button onClick={() => void handleSend()} disabled={!draft.trim() || sendMutation.isPending}>
                    {sendMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Online Users
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[68vh] overflow-auto p-3">
          {!selectedRoom ? (
            <p className="text-sm text-slate-400">Select a room to see active users.</p>
          ) : onlineUsers.length === 0 ? (
            <p className="text-sm text-slate-400">No active users right now.</p>
          ) : (
            <div className="space-y-2">
              {onlineUsers.map((userLabel) => (
                <div key={userLabel} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">
                  {userLabel}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Study Room" description="Set up a realtime collaboration room.">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="room-name">Name</Label>
            <Input id="room-name" value={roomName} onChange={(e) => setRoomName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="room-description">Description</Label>
            <Textarea id="room-description" value={roomDescription} onChange={(e) => setRoomDescription(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void handleCreateRoom()} disabled={createRoomMutation.isPending}>
              {createRoomMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
