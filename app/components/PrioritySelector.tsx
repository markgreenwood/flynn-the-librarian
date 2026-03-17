const PRIORITY_OPTIONS = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

interface PrioritySelectorProps {
  itemId: string;
  priority: string;
  onSubmit: (newPriority: string) => void;
}

export function PrioritySelector({ priority, onSubmit }: PrioritySelectorProps) {
  return (
    <select
      aria-label="Priority"
      value={priority}
      onChange={(e) => onSubmit(e.target.value)}
      className="text-xs rounded border border-gray-300 bg-white px-2 py-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {PRIORITY_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
