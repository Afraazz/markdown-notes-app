
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  Search,
  Plus,
  Pin,
  FileText,
  Hash,
  Settings,
  Moon,
  Sun,
  MoreHorizontal,
  Clock3,
  Menu,
  X,
  PanelLeftClose,
} from "lucide-react";

import { useNotesStore } from "./store/useNotesStore";
import MarkdownToolbar from "./components/MarkdownToolbar";
import MarkdownPreview from "./components/MarkdownPreview";
import { formatMarkdown } from "./utils/markdown";
import type { MarkdownFormat } from "./utils/markdown";
import { useDebounce } from "./hooks/useDebounce";

function App() {
  // Zustand global state
  const notes = useNotesStore((state) => state.notes);
  const activeId = useNotesStore((state) => state.activeNoteId);

  // Zustand actions
  const addNote = useNotesStore((state) => state.addNote);
  const updateStoreNote = useNotesStore((state) => state.updateNote);
  const deleteNote = useNotesStore((state) => state.deleteNote);
  const selectNote = useNotesStore((state) => state.selectNote);
  const toggleStorePin = useNotesStore((state) => state.togglePin);

  // Local UI state
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<
    "sidebar" | "notes" | "editor"
  >("editor");

  const activeNote = notes.find((note) => note.id === activeId);

  // Local editor draft
  const [draft, setDraft] = useState({
    noteId: activeId,
    content: activeNote?.content ?? "",
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Debounced content for autosave
  const debouncedContent = useDebounce(draft.content, 600);

  // Use the current note's draft only
  const editorContent =
    draft.noteId === activeId
      ? draft.content
      : activeNote?.content ?? "";

  // Load content when switching notes
  useEffect(() => {
    setDraft({
      noteId: activeNote?.id ?? null,
      content: activeNote?.content ?? "",
    });
  }, [activeId]);

  // Save content after the user stops typing
  useEffect(() => {
    if (!activeId || draft.noteId !== activeId) return;
    if (debouncedContent !== draft.content) return;

    const currentNote = notes.find((note) => note.id === activeId);

    if (currentNote && currentNote.content !== debouncedContent) {
      updateStoreNote(activeId, { content: debouncedContent });
    }
  }, [
    activeId,
    draft.noteId,
    draft.content,
    debouncedContent,
    notes,
    updateStoreNote,
  ]);

  // Save the current draft immediately when leaving a note
  const saveCurrentDraft = () => {
    if (!draft.noteId) return;

    const currentNote = notes.find(
      (note) => note.id === draft.noteId
    );

    if (currentNote && currentNote.content !== draft.content) {
      updateStoreNote(draft.noteId, {
        content: draft.content,
      });
    }
  };

  // Update local editor content
  const handleContentChange = (value: string) => {
    if (!activeId) return;

    setDraft({
      noteId: activeId,
      content: value,
    });
  };

  // Apply Markdown formatting
  const handleFormat = (format: MarkdownFormat) => {
    if (!activeId) return;

    const textarea = textareaRef.current;
    if (!textarea) return;

    const result = formatMarkdown(
      editorContent,
      textarea.selectionStart,
      textarea.selectionEnd,
      format
    );

    handleContentChange(result.text);

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(
        result.selectionStart,
        result.selectionEnd
      );
    });
  };

  // Keyboard shortcuts
  const handleEditorKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (!(event.ctrlKey || event.metaKey)) return;

    const shortcuts: Record<string, MarkdownFormat> = {
      b: "bold",
      i: "italic",
      u: "underline",
    };

    const format = shortcuts[event.key.toLowerCase()];

    if (format) {
      event.preventDefault();
      handleFormat(format);
    }
  };

  // Search notes
  const filteredNotes = useMemo(() => {
    const query = search.toLowerCase().trim();

    return notes
      .filter((note) => {
        return (
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query) ||
          note.tags.some((tag) =>
            tag.toLowerCase().includes(query)
          )
        );
      })
      .sort(
        (a, b) => Number(b.isPinned) - Number(a.isPinned)
      );
  }, [notes, search]);

  // Create note
  const createNote = () => {
    saveCurrentDraft();
    addNote();
    setMobilePanel("editor");
  };

  // Select a note
  const handleSelectNote = (noteId: string) => {
    saveCurrentDraft();
    selectNote(noteId);
    setMobilePanel("editor");
  };

  // Update note title
  const updateNoteTitle = (value: string) => {
    if (!activeId) return;

    updateStoreNote(activeId, {
      title: value,
    });
  };

  // Pin / unpin active note
  const togglePin = () => {
    if (!activeId) return;

    toggleStorePin(activeId);
  };

  // Delete active note
  const handleDeleteNote = () => {
    if (!activeId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (confirmed) {
      deleteNote(activeId);
    }
  };

  // Theme styles
  const theme = dark
    ? "bg-[#151714] text-[#E9EDE5]"
    : "bg-[#FAFAF8] text-[#252820]";

  const sidebarTheme = dark
    ? "bg-[#191C18] border-white/10"
    : "bg-[#F5F5F1] border-black/[0.07]";

  const panelTheme = dark
    ? "bg-[#191C18] border-white/10"
    : "bg-white border-black/[0.07]";

  const mutedHover = dark
    ? "hover:bg-white/5"
    : "hover:bg-black/5";

  const tagTheme = dark
    ? "bg-[#303B2E] text-[#C5D9BA]"
    : "bg-[#E9EEE6] text-[#526B4D]";

  return (
    <main
      className={`h-dvh w-full overflow-hidden ${theme} transition-colors duration-300`}
    >
      <div className="flex h-full min-h-0 min-w-0">

        {/* SIDEBAR */}
        <aside
          className={`flex h-full w-[245px] min-h-0 shrink-0 flex-col overflow-y-auto border-r p-5 ${sidebarTheme} max-md:hidden`}
        >
          {/* BRAND */}
          <div className="mb-10 flex shrink-0 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#354A35] text-white">
                <FileText size={19} />
              </div>

              <span className="text-xl font-semibold tracking-tight">
                notes<span className="text-[#83A778]">.</span>
              </span>
            </div>

            <PanelLeftClose
              size={17}
              className="text-gray-400"
            />
          </div>

          {/* NEW NOTE */}
          <button
            onClick={createNote}
            className="mb-7 flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#354A35] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#456045] active:scale-[0.98]"
          >
            <Plus size={17} />
            New note
          </button>

          {/* WORKSPACE */}
          <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
            Workspace
          </p>

          <nav className="shrink-0 space-y-1">
            <button
              onClick={() => {
                setSearch("");
                setMobilePanel("notes");
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                dark
                  ? "bg-[#303B2E] text-[#DCE9D5]"
                  : "bg-[#E8EDE4] text-[#354A35]"
              }`}
            >
              <FileText size={17} />
              All notes
              <span className="ml-auto text-xs">
                {notes.length}
              </span>
            </button>

            <button
              onClick={() => setSearch("")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-500 transition ${mutedHover}`}
            >
              <Pin size={16} />
              Pinned
            </button>

            <button
              onClick={() => setSearch("")}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-500 transition ${mutedHover}`}
            >
              <Clock3 size={16} />
              Recent
            </button>
          </nav>

          {/* TAGS */}
          <div className="mb-3 mt-10 flex shrink-0 items-center justify-between px-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
              Your tags
            </p>

            <Plus size={15} className="text-gray-400" />
          </div>

          <div className="shrink-0 space-y-1">
            {[
              "Personal",
              "Development",
              "Projects",
              "Learning",
              "Work",
            ].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearch(tag);
                  setMobilePanel("notes");
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-500 transition ${mutedHover}`}
              >
                <Hash size={15} />
                {tag}
              </button>
            ))}
          </div>

          {/* BOTTOM SETTINGS */}
          <div className="mt-auto shrink-0 pt-10">
            <button
              onClick={() => setDark(!dark)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-500 transition ${mutedHover}`}
            >
              {dark ? (
                <Sun size={17} />
              ) : (
                <Moon size={17} />
              )}

              {dark ? "Light appearance" : "Dark appearance"}
            </button>

            <button
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-500 transition ${mutedHover}`}
            >
              <Settings size={17} />
              Settings
            </button>
          </div>
        </aside>

        {/* NOTES LIST */}
        <section
          className={`flex h-full w-[320px] min-h-0 shrink-0 flex-col overflow-y-auto border-r ${panelTheme} max-md:w-full max-md:border-r-0 ${
            mobilePanel !== "notes" ? "max-md:hidden" : ""
          }`}
        >
          <div className="p-6">
            {/* NOTES HEADER */}
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">
                  MY WORKSPACE
                </p>

                <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                  All notes
                </h1>
              </div>

              <button
                onClick={createNote}
                title="Create new note"
                className="rounded-xl bg-[#354A35] p-2.5 text-white transition hover:bg-[#456045] active:scale-95"
              >
                <Plus size={19} />
              </button>
            </div>

            {/* SEARCH */}
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-3 ${
                dark
                  ? "border-white/10 bg-white/5"
                  : "border-gray-200 bg-[#FAFAF8]"
              }`}
            >
              <Search
                size={17}
                className="shrink-0 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search your notes..."
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-400"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-gray-400"
                  title="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* NOTES COUNT */}
            <div className="mb-4 mt-7 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-400">
                {filteredNotes.length} NOTES
              </span>

              <MoreHorizontal
                size={18}
                className="text-gray-400"
              />
            </div>

            {/* NOTE CARDS */}
            <div className="space-y-2">
              {filteredNotes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => handleSelectNote(note.id)}
                  className={`w-full rounded-xl border p-4 text-left transition duration-200 ${
                    activeId === note.id
                      ? dark
                        ? "border-[#6C8965] bg-[#263126]"
                        : "border-[#CBD8C6] bg-[#F3F6F0]"
                      : dark
                        ? "border-transparent hover:bg-white/5"
                        : "border-transparent hover:bg-gray-50"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">
                      {note.title || "Untitled"}
                    </span>

                    {note.isPinned && (
                      <Pin
                        size={14}
                        className="shrink-0 text-[#83A778]"
                      />
                    )}
                  </div>

                  <p className="mb-3 line-clamp-2 text-xs leading-5 text-gray-400">
                    {note.content.replace(/[#*`>-]/g, "")}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-md px-2 py-1 text-[10px] ${tagTheme}`}
                      >
                        {tag}
                      </span>
                    ))}

                    <span className="ml-auto text-[10px] text-gray-400">
                      {new Date(
                        note.updatedAt
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </button>
              ))}

              {filteredNotes.length === 0 && (
                <p className="py-10 text-center text-sm text-gray-400">
                  No notes found.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* EDITOR */}
        <section
          className={`flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-y-auto ${
            mobilePanel !== "editor" ? "max-md:hidden" : ""
          }`}
        >
          {/* EDITOR HEADER */}
          <header
            className={`sticky top-0 z-10 flex h-[68px] min-h-[68px] shrink-0 items-center justify-between border-b px-7 backdrop-blur-xl ${
              dark
                ? "border-white/10 bg-[#191C18]/95"
                : "border-black/[0.07] bg-white/95"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3 text-xs text-gray-400">
              <span>All notes</span>
              <span>/</span>

              <span className="truncate text-current">
                {activeNote?.title || "No note selected"}
              </span>
            </div>

            <div className="ml-3 flex shrink-0 items-center gap-3">
              <span className="hidden text-xs text-[#83A778] sm:inline">
                Workspace preview
              </span>

              <button
                onClick={togglePin}
                disabled={!activeNote}
                title={
                  activeNote?.isPinned
                    ? "Unpin note"
                    : "Pin note"
                }
                className={`rounded-lg p-2 transition ${mutedHover} ${
                  activeNote?.isPinned
                    ? "text-[#83A778]"
                    : "text-gray-400"
                } disabled:opacity-30`}
              >
                <Pin size={18} />
              </button>

              <button
                onClick={handleDeleteNote}
                disabled={!activeNote}
                title="Delete note"
                className={`rounded-lg p-2 text-gray-400 transition hover:text-red-500 ${mutedHover} disabled:opacity-30`}
              >
                <MoreHorizontal size={19} />
              </button>
            </div>
          </header>

          {/* EDITOR CONTENT */}
          {activeNote ? (
            <div className="mx-auto w-full max-w-6xl px-8 py-12 pb-28 max-sm:px-5">
              {/* NOTE TAGS AND DATE */}
              <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                {activeNote.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-md px-2.5 py-1 ${tagTheme}`}
                  >
                    {tag}
                  </span>
                ))}

                <span className="ml-auto whitespace-nowrap">
                  <Clock3
                    size={13}
                    className="mr-1 inline"
                  />
                  Edited recently
                </span>
              </div>

              {/* NOTE TITLE */}
              <input
                value={activeNote.title}
                onChange={(event) =>
                  updateNoteTitle(event.target.value)
                }
                placeholder="Untitled"
                className="mb-7 w-full bg-transparent text-4xl font-semibold tracking-tight outline-none placeholder:text-gray-300 max-sm:text-3xl"
              />

              {/* MARKDOWN TOOLBAR */}
              <div
                className={`mb-5 rounded-xl border p-2 ${
                  dark
                    ? "border-white/10 bg-white/5"
                    : "border-gray-200 bg-white"
                }`}
              >
                <MarkdownToolbar
                  onFormat={handleFormat}
                  disabled={!activeNote}
                />
              </div>

              {/* EDITOR AND LIVE PREVIEW */}
              <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
                {/* MARKDOWN INPUT */}
                <div className="min-w-0">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Markdown editor
                    </span>

                    <span className="text-xs text-gray-400">
                      Write here
                    </span>
                  </div>

                  <textarea
                    ref={textareaRef}
                    value={editorContent}
                    onChange={(event) =>
                      handleContentChange(event.target.value)
                    }
                    onKeyDown={handleEditorKeyDown}
                    placeholder="Start writing your thoughts..."
                    spellCheck
                    className={`min-h-[55vh] w-full resize-y rounded-xl p-4 text-[15px] leading-8 outline-none ${
                      dark
                        ? "bg-white/[0.03] text-[#DCE2D7] placeholder:text-gray-500"
                        : "bg-[#FAFAF8] text-[#555B50] placeholder:text-gray-400"
                    }`}
                  />
                </div>

                {/* LIVE MARKDOWN PREVIEW */}
                <div className="min-w-0">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Live preview
                    </span>

                    <span className="text-xs text-[#83A778]">
                      Preview
                    </span>
                  </div>

                  <div
                    className={`min-h-[55vh] overflow-x-auto rounded-xl border p-5 ${
                      dark
                        ? "border-white/10 bg-white/[0.03]"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <MarkdownPreview
                      content={editorContent}
                      dark={dark}
                    />
                  </div>
                </div>
              </div>

              {/* EDITOR FOOTER */}
              <div
                className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-gray-400 ${
                  dark
                    ? "border-white/10"
                    : "border-black/[0.07]"
                }`}
              >
                <span>Markdown editor · Autosaves after typing</span>

                <span>
                  {
                    editorContent
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean).length
                  }{" "}
                  words
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-gray-400">
              <FileText size={40} strokeWidth={1} />

              <p className="mt-4 text-sm">
                Select a note to start writing
              </p>

              <button
                onClick={createNote}
                className="mt-5 rounded-xl bg-[#354A35] px-5 py-2.5 text-sm text-white transition hover:bg-[#456045]"
              >
                Create a note
              </button>
            </div>
          )}
        </section>
      </div>

      {/* MOBILE NAVIGATION */}
      <div
        className={`fixed bottom-0 left-0 z-20 hidden w-full border-t p-3 pb-[max(12px,env(safe-area-inset-bottom))] max-md:flex ${
          dark
            ? "border-white/10 bg-[#191C18]"
            : "border-gray-200 bg-white"
        }`}
      >
        {[
          {
            id: "sidebar",
            icon: Menu,
            label: "Menu",
          },
          {
            id: "notes",
            icon: FileText,
            label: "Notes",
          },
          {
            id: "editor",
            icon: Plus,
            label: "Editor",
          },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => {
              if (id === "sidebar") {
                setMobilePanel("sidebar");
              } else if (id === "editor" && !activeNote) {
                createNote();
              } else {
                if (id === "notes") {
                  saveCurrentDraft();
                }

                setMobilePanel(id as "notes" | "editor");
              }
            }}
            className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-1 text-xs transition ${
              mobilePanel === id
                ? "text-[#83A778]"
                : "text-gray-400"
            }`}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </div>

      {/* MOBILE SIDEBAR DRAWER */}
      {mobilePanel === "sidebar" && (
        <div className="fixed inset-0 z-30 hidden max-md:block">
          <button
            aria-label="Close menu"
            onClick={() => setMobilePanel("notes")}
            className="absolute inset-0 bg-black/40"
          />

          <aside
            className={`absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col overflow-y-auto border-r p-5 shadow-2xl ${
              dark
                ? "border-white/10 bg-[#191C18]"
                : "border-gray-200 bg-[#F5F5F1]"
            }`}
          >
            <div className="mb-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#354A35] text-white">
                  <FileText size={19} />
                </div>

                <span className="text-xl font-semibold">
                  notes<span className="text-[#83A778]">.</span>
                </span>
              </div>

              <button
                onClick={() => setMobilePanel("notes")}
                className="rounded-lg p-2 text-gray-400 hover:bg-black/5"
              >
                <X size={19} />
              </button>
            </div>

            <button
              onClick={createNote}
              className="mb-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#354A35] px-4 py-3 text-sm font-medium text-white"
            >
              <Plus size={17} />
              New note
            </button>

            <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
              Workspace
            </p>

            <button
              onClick={() => {
                setSearch("");
                setMobilePanel("notes");
              }}
              className={`mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                dark
                  ? "bg-[#303B2E] text-[#DCE9D5]"
                  : "bg-[#E8EDE4] text-[#354A35]"
              }`}
            >
              <FileText size={17} />
              All notes
              <span className="ml-auto">
                {notes.length}
              </span>
            </button>

            <p className="mb-3 mt-8 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">
              Your tags
            </p>

            {[
              "Personal",
              "Development",
              "Projects",
              "Learning",
              "Work",
            ].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearch(tag);
                  setMobilePanel("notes");
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-500 ${mutedHover}`}
              >
                <Hash size={15} />
                {tag}
              </button>
            ))}

            <div className="mt-auto pt-10">
              <button
                onClick={() => setDark(!dark)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-500"
              >
                {dark ? <Sun size={17} /> : <Moon size={17} />}
                {dark ? "Light appearance" : "Dark appearance"}
              </button>

              <button
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-500"
              >
                <Settings size={17} />
                Settings
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default App;
