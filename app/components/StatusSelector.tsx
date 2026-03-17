const STATUS_OPTIONS = [
  { value: "to_read", label: "To Read" },
  { value: "reading", label: "Reading" },
  { value: "completed", label: "Completed" },
];

interface StatusSelectorProps {
  itemId: string;
  status: string;
  onSubmit: (newStatus: string) => void;
}

export function StatusSelector({ status, onSubmit }: StatusSelectorProps) {
  return (
    <select
      aria-label="Status"
      value={status}
      onChange={(e) => onSubmit(e.target.value)}
      className="text-xs rounded border border-gray-300 bg-white px-2 py-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {STATUS_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
