
import { create } from "zustand";
import {
  persist,
  createJSONStorage,
} from "zustand/middleware";

import type { Note } from "../types/note";
import { sampleNotes } from "../data/sampleNotes";

interface NotesStore {
  // State
  notes: Note[];
  activeNoteId: string | null;
  isDarkMode: boolean;

  // Note actions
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

  // Tag actions
  addTag: (id: string, tag: string) => void;
  removeTag: (id: string, tag: string) => void;

  // Theme actions
  setDarkMode: (enabled: boolean) => void;
  toggleDarkMode: () => void;
}

export const useNotesStore = create<NotesStore>()(
  persist(
    (set, get) => ({
      // Initial state
      notes: sampleNotes,
      activeNoteId: sampleNotes[0]?.id ?? null,
      isDarkMode: false,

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

      // ADD TAG
      addTag: (id, tag) => {
        const cleanTag = tag.trim();

        if (!cleanTag) return;

        set((state) => ({
          notes: state.notes.map((note) => {
            if (note.id !== id) return note;

            const alreadyExists = note.tags.some(
              (existingTag) =>
                existingTag.toLowerCase() ===
                cleanTag.toLowerCase()
            );

            if (alreadyExists) return note;

            return {
              ...note,
              tags: [...note.tags, cleanTag],
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      // REMOVE TAG
      removeTag: (id, tag) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  tags: note.tags.filter(
                    (existingTag) => existingTag !== tag
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : note
          ),
        }));
      },

      // SET DARK MODE
      setDarkMode: (enabled) => {
        set({ isDarkMode: enabled });
      },

      // TOGGLE DARK MODE
      toggleDarkMode: () => {
        set((state) => ({
          isDarkMode: !state.isDarkMode,
        }));
      },
    }),

    {
      name: "markdown-notes-storage",

      storage: createJSONStorage(() => localStorage),

      version: 2,

      partialize: (state) => ({
        notes: state.notes,
        activeNoteId: state.activeNoteId,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);
