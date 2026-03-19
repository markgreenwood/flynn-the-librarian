import { useFetcher } from "react-router";
import { StatusSelector } from "./StatusSelector";
import { CompletionDate } from "./CompletionDate";
import { TagSelector } from "./TagSelector";
import { PrioritySelector } from "./PrioritySelector";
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

  const status = (statusFetcher.formData?.get("status") as Status) ?? item.status;
  const priority = (priorityFetcher.formData?.get("priority") as Priority) ?? item.priority;
  const completionDate =
    (completionFetcher.formData?.get("completionDate") as string) ?? item.completionDate ?? null;
  const ownedOnKindle =
    kindleFetcher.formData != null
      ? kindleFetcher.formData.get("ownedOnKindle") === "true"
      : item.ownedOnKindle;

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
          <TagSelector itemId={item.id} allTags={allTags} assignedTags={item.tags ?? []} />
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
