
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Link,
  Code,
  Table,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { MarkdownFormat } from "../utils/markdown";

interface MarkdownToolbarProps {
  onFormat: (format: MarkdownFormat) => void;
  disabled?: boolean;
}

interface ToolbarItem {
  label: string;
  format: MarkdownFormat;
  icon: LucideIcon;
  shortcut?: string;
}

const toolbarItems: ToolbarItem[] = [
  { label: "Bold", format: "bold", icon: Bold, shortcut: "Ctrl+B" },
  { label: "Italic", format: "italic", icon: Italic, shortcut: "Ctrl+I" },
  {
    label: "Underline",
    format: "underline",
    icon: Underline,
    shortcut: "Ctrl+U",
  },
  {
    label: "Strikethrough",
    format: "strikethrough",
    icon: Strikethrough,
  },
  { label: "Heading 1", format: "heading1", icon: Heading1 },
  { label: "Heading 2", format: "heading2", icon: Heading2 },
  { label: "Bulleted list", format: "bulletList", icon: List },
  { label: "Numbered list", format: "numberedList", icon: ListOrdered },
  { label: "Insert link", format: "link", icon: Link },
  { label: "Inline code", format: "code", icon: Code },
  { label: "Insert table", format: "table", icon: Table },
];

function MarkdownToolbar({
  onFormat,
  disabled = false,
}: MarkdownToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Markdown formatting"
      className="flex flex-wrap items-center gap-1"
    >
      {toolbarItems.map(({ label, format, icon: Icon, shortcut }) => (
        <button
          key={format}
          type="button"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onFormat(format)}
          title={shortcut ? `${label} (${shortcut})` : label}
          aria-label={label}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-[#E9EEE6] hover:text-[#354A35] disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-[#C5D9BA]"
        >
          <Icon size={17} strokeWidth={2} />
        </button>
      ))}
    </div>
  );
}

export default MarkdownToolbar;
