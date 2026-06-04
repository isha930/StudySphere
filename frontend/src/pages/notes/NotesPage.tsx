import { useMemo, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCreateNote, useDeleteNote, useNotesQuery, useUpdateNote } from "@/hooks/use-notes";
import type { Note } from "@/types/note";

type NoteFormState = {
  title: string;
  content: string;
};

const emptyForm: NoteFormState = { title: "", content: "" };

export function NotesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [deleteNote, setDeleteNote] = useState<Note | null>(null);
  const [form, setForm] = useState<NoteFormState>(emptyForm);

  const notesQuery = useNotesQuery();
  const createMutation = useCreateNote();
  const updateMutation = useUpdateNote();
  const deleteMutation = useDeleteNote();

  const notes = useMemo(() => notesQuery.data ?? [], [notesQuery.data]);

  const openCreate = () => {
    setForm(emptyForm);
    setCreateOpen(true);
  };

  const openEdit = (note: Note) => {
    setForm({ title: note.title, content: note.content });
    setEditNote(note);
  };

  const handleCreate = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast.error("Title and content are required.");
      return;
    }
    try {
      await createMutation.mutateAsync({ title: form.title.trim(), content: form.content.trim() });
      toast.success("Note created.");
      setCreateOpen(false);
      setForm(emptyForm);
    } catch {
      toast.error("Failed to create note.");
    }
  };

  const handleEdit = async () => {
    if (!editNote) {
      return;
    }
    if (!form.title.trim() || !form.content.trim()) {
      toast.error("Title and content are required.");
      return;
    }
    try {
      await updateMutation.mutateAsync({ id: editNote.id, payload: { title: form.title.trim(), content: form.content.trim() } });
      toast.success("Note updated.");
      setEditNote(null);
      setForm(emptyForm);
    } catch {
      toast.error("Failed to update note.");
    }
  };

  const handleDelete = async () => {
    if (!deleteNote) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(deleteNote.id);
      toast.success("Note deleted.");
      setDeleteNote(null);
    } catch {
      toast.error("Failed to delete note.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Notes</h1>
          <p className="text-sm text-slate-400">Capture and organize study insights in one place.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Note
        </Button>
      </div>

      {notesQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx}>
              <CardHeader>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No notes yet</CardTitle>
            <CardDescription>Create your first note to begin your knowledge base.</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => (
            <Card key={note.id} className="hover:-translate-y-0.5">
              <CardHeader>
                <CardTitle className="line-clamp-1">{note.title}</CardTitle>
                <CardDescription>Updated {new Date(note.updatedAtUtc).toLocaleString()}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="mb-4 line-clamp-5 text-sm text-slate-300">{note.content}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(note)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteNote(note)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create note" description="Add a new study note.">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="note-title">Title</Label>
            <Input id="note-title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note-content">Content</Label>
            <Textarea id="note-content" value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!editNote} onClose={() => setEditNote(null)} title="Edit note" description="Update your note details.">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-note-title">Title</Label>
            <Input id="edit-note-title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-note-content">Content</Label>
            <Textarea id="edit-note-content" value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditNote(null)}>
              Cancel
            </Button>
            <Button onClick={handleEdit} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteNote} onClose={() => setDeleteNote(null)} title="Delete note?" description="This action cannot be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setDeleteNote(null)}>
            Cancel
          </Button>
          <Button onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
