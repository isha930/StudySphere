import { apiClient } from "@/services/api/client";
import type { ApiResponse } from "@/types/api";
import type { CreateStudyRoomPayload, Message, StudyRoom, StudyRoomListItem } from "@/types/study-room";

export async function getStudyRooms(): Promise<StudyRoomListItem[]> {
  const { data } = await apiClient.get<ApiResponse<StudyRoomListItem[]>>("/studyrooms");
  return data.data;
}

export async function createStudyRoom(payload: CreateStudyRoomPayload): Promise<StudyRoom> {
  const { data } = await apiClient.post<ApiResponse<StudyRoom>>("/studyrooms", payload);
  return data.data;
}

export async function joinStudyRoom(roomId: string): Promise<StudyRoom> {
  const { data } = await apiClient.post<ApiResponse<StudyRoom>>(`/studyrooms/${roomId}/join`);
  return data.data;
}

export async function getRoomMessages(roomId: string): Promise<Message[]> {
  const { data } = await apiClient.get<ApiResponse<Message[]>>(`/study-rooms/${roomId}/messages`);
  return data.data;
}
