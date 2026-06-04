export type Note = {
  id: string;
  title: string;
  content: string;
  createdAtUtc: string;
  updatedAtUtc: string;
};

export type CreateNotePayload = {
  title: string;
  content: string;
};

export type UpdateNotePayload = {
  title: string;
  content: string;
};
