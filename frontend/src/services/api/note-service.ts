import { apiClient } from "@/services/api/client";
import type { ApiResponse } from "@/types/api";
import type { CreateNotePayload, Note, UpdateNotePayload } from "@/types/note";

export async function getNotes(): Promise<Note[]> {
  const { data } = await apiClient.get<ApiResponse<Note[]>>("/notes");
  return data.data;
}

export async function createNote(payload: CreateNotePayload): Promise<Note> {
  const { data } = await apiClient.post<ApiResponse<Note>>("/notes", payload);
  return data.data;
}

export async function updateNote(noteId: string, payload: UpdateNotePayload): Promise<Note> {
  const { data } = await apiClient.put<ApiResponse<Note>>(`/notes/${noteId}`, payload);
  return data.data;
}

export async function deleteNote(noteId: string): Promise<void> {
  await apiClient.delete(`/notes/${noteId}`);
}
