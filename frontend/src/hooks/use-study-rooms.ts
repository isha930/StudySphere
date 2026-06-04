import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createStudyRoom, getRoomMessages, getStudyRooms, joinStudyRoom } from "@/services/api/study-room-service";
import { studyRoomSocket } from "@/services/signalr/study-room-socket";
import { queryKeys } from "@/lib/query-keys";
import type { Message, StudyRoomListItem } from "@/types/study-room";

export function useStudyRoomsQuery() {
  return useQuery({
    queryKey: queryKeys.studyRooms,
    queryFn: getStudyRooms,
  });
}

export function useCreateStudyRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStudyRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.studyRooms });
    },
  });
}

export function useJoinStudyRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roomId: string) => joinStudyRoom(roomId),
    onMutate: async (roomId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.studyRooms });
      const previous = queryClient.getQueryData<StudyRoomListItem[]>(queryKeys.studyRooms);
      queryClient.setQueryData<StudyRoomListItem[]>(queryKeys.studyRooms, (old = []) =>
        old.map((room) => (room.id === roomId ? { ...room, isMember: true, memberCount: room.memberCount + 1 } : room))
      );
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKeys.studyRooms, ctx.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.studyRooms });
    },
  });
}

export function useRoomMessagesQuery(roomId: string | null) {
  return useQuery({
    queryKey: roomId ? queryKeys.roomMessages(roomId) : ["study-room-messages", "none"],
    queryFn: () => getRoomMessages(roomId as string),
    enabled: !!roomId,
  });
}

export function useSendRealtimeMessage(roomId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (content: string) => {
      if (!roomId) {
        throw new Error("No room selected");
      }
      await studyRoomSocket.sendMessage(roomId, content);
    },
    onMutate: async (content) => {
      if (!roomId) {
        return;
      }
      const key = queryKeys.roomMessages(roomId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Message[]>(key);
      const optimistic: Message = {
        id: `tmp-${Date.now()}`,
        studyRoomId: roomId,
        userId: "self",
        userFullName: "You",
        content,
        createdAtUtc: new Date().toISOString(),
        updatedAtUtc: new Date().toISOString(),
      };
      queryClient.setQueryData<Message[]>(key, (old = []) => [...old, optimistic]);
      return { key, previous };
    },
    onError: (_e, _content, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(ctx.key, ctx.previous);
      }
    },
    onSettled: () => {
      if (roomId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.roomMessages(roomId) });
      }
    },
  });
}
