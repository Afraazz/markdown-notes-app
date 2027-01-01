
import { useState } from "react";
import { Plus, X, Hash } from "lucide-react";

interface TagManagerProps {
  tags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  dark?: boolean;
}

function TagManager({
  tags,
  onAddTag,
  onRemoveTag,
  dark = false,
}: TagManagerProps) {
  const [newTag, setNewTag] = useState("");

  const handleAddTag = () => {
    const cleanTag = newTag.trim();

    if (!cleanTag) return;

    const alreadyExists = tags.some(
      (tag) => tag.toLowerCase() === cleanTag.toLowerCase()
    );

    if (alreadyExists) {
      setNewTag("");
      return;
    }

    onAddTag(cleanTag);
    setNewTag("");
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className={`group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${
            dark
              ? "bg-[#303B2E] text-[#C5D9BA]"
              : "bg-[#E9EEE6] text-[#526B4D]"
          }`}
        >
          <Hash size={12} />
          {tag}

          <button
            type="button"
            onClick={() => onRemoveTag(tag)}
            aria-label={`Remove ${tag} tag`}
            title={`Remove ${tag}`}
            className="ml-0.5 rounded-full p-0.5 opacity-60 transition hover:bg-black/10 hover:opacity-100"
          >
            <X size={12} />
          </button>
        </span>
      ))}

      <div
        className={`flex items-center gap-1 rounded-lg border px-2 py-1 ${
          dark
            ? "border-white/10 bg-white/5"
            : "border-gray-200 bg-white"
        }`}
      >
        <input
          value={newTag}
          onChange={(event) => setNewTag(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add tag..."
          aria-label="New tag name"
          maxLength={30}
          className="w-20 bg-transparent text-xs outline-none placeholder:text-gray-400"
        />

        <button
          type="button"
          onClick={handleAddTag}
          disabled={!newTag.trim()}
          aria-label="Add tag"
          title="Add tag"
          className="rounded p-0.5 text-[#83A778] transition hover:bg-[#83A778]/10 disabled:opacity-40"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

export default TagManager;
