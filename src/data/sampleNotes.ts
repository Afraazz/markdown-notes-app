
import type { Note } from "../types/note";

export const sampleNotes: Note[] = [
  {
    id: "note-1",
    title: "Welcome to Notes",
    content: "# Welcome to Notes\n\nYour personal space for ideas, thoughts and projects.\n\nStart writing something **amazing**.",
    tags: ["Personal"],
    isPinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note-2",
    title: "React Learning Roadmap",
    content: "# React Learning Roadmap\n\n## Topics to learn\n\n- React fundamentals\n- TypeScript\n- Zustand\n- Tailwind CSS\n- Testing with Vitest\n\n**Goal:** Become a better frontend developer.",
    tags: ["Development", "Learning"],
    isPinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note-3",
    title: "My Project Ideas",
    content: "# Project Ideas\n\n1. Markdown Notes App\n2. Portfolio Website\n3. AI-powered tools\n\nBuild something useful.",
    tags: ["Projects"],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note-4",
    title: "Daily Journal",
    content: "# Daily Journal\n\n## Today's thoughts\n\nWrite down your ideas, experiences and goals here.",
    tags: ["Personal"],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "note-5",
    title: "Internship Tasks",
    content: "# Internship Tasks\n\n- Complete project setup\n- Build the notes interface\n- Implement Markdown editor\n- Test all features\n- Deploy the application",
    tags: ["Work", "Development"],
    isPinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
