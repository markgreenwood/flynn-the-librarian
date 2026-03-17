import { useFetcher } from "react-router";
import { StatusSelector } from "./StatusSelector";
import { CompletionDate } from "./CompletionDate";
import { TagSelector } from "./TagSelector";

const PRIORITY_LABELS: Record<string, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-green-100 text-green-700",
};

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
  const completionDate =
    (fetcher.formData?.get("completionDate") as string) ?? item.completionDate ?? null;

  function submitStatus(newStatus: string) {
    fetcher.submit(
      { intent: "update-status", status: newStatus },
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
          <span
            className={`text-xs px-2 py-1 rounded-full ${PRIORITY_COLORS[item.priority] ?? "bg-gray-100 text-gray-700"}`}
          >
            {PRIORITY_LABELS[item.priority] ?? item.priority}
          </span>
        </div>
      </div>
    </div>
  );
}
