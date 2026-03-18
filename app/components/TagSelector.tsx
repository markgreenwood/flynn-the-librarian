import { useState } from "react";
import { useFetcher } from "react-router";
import { TagChip } from "./TagChip";
import type { Tag } from "~/types";

interface TagSelectorProps {
  itemId: string;
  allTags: Tag[];
  assignedTags: Tag[];
}

export function TagSelector({ itemId, allTags, assignedTags }: TagSelectorProps) {
  const [open, setOpen] = useState(false);
  const fetcher = useFetcher();

  const assignedIds = new Set(assignedTags.map((t) => t.id));
  const available = allTags.filter((t) => !assignedIds.has(t.id));

  function addTag(tagId: string) {
    fetcher.submit(
      { intent: "add-tag", tagId },
      { method: "post", action: `/items/${itemId}/tags` },
    );
    setOpen(false);
  }

  function removeTag(tagId: string) {
    fetcher.submit(
      { intent: "remove-tag", tagId },
      { method: "post", action: `/items/${itemId}/tags` },
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1 mt-1">
      {assignedTags.map((tag) => (
        <TagChip key={tag.id} name={tag.name} onRemove={() => removeTag(tag.id)} />
      ))}
      {available.length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Add tag"
            className="text-xs px-2 py-0.5 rounded-full border border-dashed border-gray-400 text-gray-500 hover:border-blue-500 hover:text-blue-600"
          >
            + Add tag
          </button>
          {open && (
            <select
              size={Math.min(available.length, 5)}
              role="listbox"
              autoFocus
              className="absolute z-10 left-0 mt-1 rounded-md border border-gray-300 bg-white text-gray-900 shadow-md text-sm"
              onChange={(e) => addTag(e.target.value)}
              onBlur={() => setOpen(false)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            >
              {available.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}
    </div>
  );
}
