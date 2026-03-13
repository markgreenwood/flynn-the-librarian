const STATUS_LABELS: Record<string, string> = {
  to_read: "To Read",
  reading: "Reading",
  completed: "Completed",
};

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

interface BookListItemProps {
  item: {
    id: string;
    title: string;
    author: string;
    status: string;
    priority: string;
  };
}

export function BookListItem({ item }: BookListItemProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium text-gray-900">{item.title}</p>
          <p className="text-sm text-gray-500">{item.author}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
            {STATUS_LABELS[item.status] ?? item.status}
          </span>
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
