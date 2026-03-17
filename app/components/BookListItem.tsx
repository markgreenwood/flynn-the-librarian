import { useFetcher } from "react-router";
import { StatusSelector } from "./StatusSelector";
import { CompletionDate } from "./CompletionDate";
import { TagSelector } from "./TagSelector";
import { PrioritySelector } from "./PrioritySelector";

interface Tag {
  id: string;
  name: string;
}

interface BookListItemProps {
  item: {
    id: string;
    title: string;
    author: string;
    status: string;
    priority: string;
    completionDate?: string | null;
    tags?: Tag[];
  };
  allTags?: Tag[];
}

export function BookListItem({ item, allTags = [] }: BookListItemProps) {
  const fetcher = useFetcher();
  const status = (fetcher.formData?.get("status") as string) ?? item.status;
  const priority = (fetcher.formData?.get("priority") as string) ?? item.priority;
  const completionDate =
    (fetcher.formData?.get("completionDate") as string) ?? item.completionDate ?? null;

  function submitStatus(newStatus: string) {
    fetcher.submit(
      { intent: "update-status", status: newStatus },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  function submitPriority(newPriority: string) {
    fetcher.submit(
      { intent: "update-priority", priority: newPriority },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  function submitCompletionDate(date: string) {
    fetcher.submit(
      { intent: "update-completion-date", completionDate: date },
      { method: "post", action: `/items/${item.id}` },
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-900">{item.title}</p>
          <p className="text-sm text-gray-500">{item.author}</p>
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
          <StatusSelector itemId={item.id} status={status} onSubmit={submitStatus} />
          <PrioritySelector itemId={item.id} priority={priority} onSubmit={submitPriority} />
        </div>
      </div>
    </div>
  );
}
