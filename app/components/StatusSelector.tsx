import { STATUS_OPTIONS } from "~/constants";
import type { Status } from "~/types";

interface StatusSelectorProps {
  status: Status;
  onSubmit: (newStatus: Status) => void;
}

export function StatusSelector({ status, onSubmit }: StatusSelectorProps) {
  return (
    <select
      aria-label="Status"
      value={status}
      onChange={(e) => onSubmit(e.target.value as Status)}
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
