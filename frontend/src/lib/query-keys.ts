export const queryKeys = {
  notes: ["notes"] as const,
  tasks: ["tasks"] as const,
  studyRooms: ["study-rooms"] as const,
  roomMessages: (roomId: string) => ["study-room-messages", roomId] as const,
};
