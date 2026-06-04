export type StudyRoom = {
  id: string;
  name: string;
  description?: string | null;
  ownerUserId: string;
  memberCount: number;
  createdAtUtc: string;
};

export type StudyRoomListItem = StudyRoom & {
  isMember: boolean;
};

export type CreateStudyRoomPayload = {
  name: string;
  description?: string;
};

export type Message = {
  id: string;
  studyRoomId: string;
  userId: string;
  userFullName: string;
  content: string;
  createdAtUtc: string;
  updatedAtUtc: string;
};

export type SendMessagePayload = {
  content: string;
};

export type TypingEvent = {
  roomId: string;
  userId: string;
  user: string;
  isTyping: boolean;
};
