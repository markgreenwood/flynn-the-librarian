import { useFetcher } from "react-router";
import { useState } from "react";
import { StatusSelector } from "./StatusSelector";
import { CompletionDate } from "./CompletionDate";
import { TagSelector } from "./TagSelector";
import { PrioritySelector } from "./PrioritySelector";
import { AvailabilityChecker } from "./AvailabilityChecker";
import type { ListItem, Tag, Status, Priority } from "~/types";

interface BookListItemProps {
  item: ListItem;
  allTags?: Tag[];
}

export function BookListItem({ item, allTags = [] }: BookListItemProps) {
  const statusFetcher = useFetcher();
  const priorityFetcher = useFetcher();
  const completionFetcher = useFetcher();
  const kindleFetcher = useFetcher();
  const isbnFetcher = useFetcher();
  const [editingIsbn, setEditingIsbn] = useState(false);

  const status = (statusFetcher.formData?.get("status") as Status) ?? item.status;
  const priority = (priorityFetcher.formData?.get("priority") as Priority) ?? item.priority;
  const completionDate =
    (completionFetcher.formData?.get("completionDate") as string) ?? item.completionDate ?? null;
  const ownedOnKindle =
    kindleFetcher.formData != null
      ? kindleFetcher.formData.get("ownedOnKindle") === "true"
      : item.ownedOnKindle;
  const isbn = (isbnFetcher.formData?.get("isbn") as string | null) ?? item.isbn ?? null;

  function submitStatus(newStatus: Status) {
    statusFetcher.submit(
      { intent: "update-status", status: newStatus },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  function submitPriority(newPriority: Priority) {
    priorityFetcher.submit(
      { intent: "update-priority", priority: newPriority },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  function submitCompletionDate(date: string) {
    completionFetcher.submit(
      { intent: "update-completion-date", completionDate: date },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  function toggleKindle() {
    kindleFetcher.submit(
      { intent: "toggle-kindle", ownedOnKindle: String(!ownedOnKindle) },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  function submitIsbn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get("isbn")?.toString().trim() ?? "";
    isbnFetcher.submit(
      { intent: "update-isbn", isbn: value },
      { method: "post", action: `/items/${item.id}` },
    );
    setEditingIsbn(false);
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-900">{item.title}</p>
          <p className="text-sm text-gray-500">{item.author}</p>
          <button
            type="button"
            onClick={toggleKindle}
            className={`mt-1 inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition-colors ${
              ownedOnKindle
                ? "bg-blue-50 border-blue-300 text-blue-700"
                : "bg-gray-50 border-gray-200 text-gray-400"
            }`}
          >
            <span>&#128250;</span>
            <span>Kindle</span>
            {ownedOnKindle && <span>&#10003;</span>}
          </button>
          {editingIsbn ? (
            <form onSubmit={submitIsbn} className="mt-1 flex items-center gap-1">
              <input
                name="isbn"
                type="text"
                defaultValue={isbn ?? ""}
                placeholder="ISBN"
                autoFocus
                className="w-36 rounded border border-gray-300 px-1.5 py-0.5 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button type="submit" className="text-xs text-blue-600 hover:underline">
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingIsbn(false)}
                className="text-xs text-gray-400 hover:underline"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditingIsbn(true)}
              className="mt-1 text-xs text-gray-400 hover:text-gray-600"
            >
              {isbn ? `ISBN: ${isbn}` : "+ Add ISBN"}
            </button>
          )}
          <TagSelector itemId={item.id} allTags={allTags} assignedTags={item.tags ?? []} />
          <AvailabilityChecker itemId={item.id} />
          <div className="mt-2">
            <CompletionDate
              status={status}
              completionDate={completionDate}
              onSubmit={submitCompletionDate}
            />
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <StatusSelector status={status} onSubmit={submitStatus} />
          <PrioritySelector priority={priority} onSubmit={submitPriority} />
        </div>
      </div>
    </div>
  );
}
