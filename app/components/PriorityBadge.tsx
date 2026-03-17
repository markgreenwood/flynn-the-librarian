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

interface PriorityBadgeProps {
  priority: string;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`text-xs px-2 py-1 rounded-full ${PRIORITY_COLORS[priority] ?? "bg-gray-100 text-gray-700"}`}
    >
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}
