
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { Note } from "../types/note";
import { sampleNotes } from "../data/sampleNotes";

interface NotesStore {
  // State
  notes: Note[];
  activeNoteId: string | null;

  // Actions
  addNote: () => string;
  updateNote: (
    id: string,
    updates: Partial<
      Pick<Note, "title" | "content" | "tags" | "isPinned">
    >
  ) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;
  togglePin: (id: string) => void;
}

export const useNotesStore = create<NotesStore>()(
  persist(
    (set, get) => ({
      // Initial state
      notes: sampleNotes,
      activeNoteId: sampleNotes[0]?.id ?? null,

      // CREATE NOTE
      addNote: () => {
        const now = new Date().toISOString();

        const newNote: Note = {
          id: crypto.randomUUID(),
          title: "Untitled",
          content: "",
          tags: [],
          isPinned: false,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          notes: [newNote, ...state.notes],
          activeNoteId: newNote.id,
        }));

        return newNote.id;
      },

      // UPDATE NOTE
      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : note
          ),
        }));
      },

      // DELETE NOTE
      deleteNote: (id) => {
        const remainingNotes = get().notes.filter(
          (note) => note.id !== id
        );

        set((state) => ({
          notes: remainingNotes,
          activeNoteId:
            state.activeNoteId === id
              ? remainingNotes[0]?.id ?? null
              : state.activeNoteId,
        }));
      },

      // SELECT NOTE
      selectNote: (id) => {
        set({ activeNoteId: id });
      },

      // PIN / UNPIN NOTE
      togglePin: (id) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  isPinned: !note.isPinned,
                  updatedAt: new Date().toISOString(),
                }
              : note
          ),
        }));
      },
    }),
    {
      name: "markdown-notes-storage",

      storage: createJSONStorage(() => localStorage),

      version: 1,

      partialize: (state) => ({
        notes: state.notes,
        activeNoteId: state.activeNoteId,
      }),
    }
  )
);
