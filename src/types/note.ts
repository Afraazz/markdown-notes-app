
export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export type Theme = "light" | "dark";

export type NoteFilter =
  | "all"
  | "pinned"
  | "recent";
