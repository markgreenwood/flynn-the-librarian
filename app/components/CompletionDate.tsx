import type { Status } from "~/types";

interface CompletionDateProps {
  status: Status;
  completionDate: string | null;
  onSubmit: (date: string) => void;
}

export function CompletionDate({ status, completionDate, onSubmit }: CompletionDateProps) {
  if (status !== "completed") return null;

  return (
    <div className="flex items-center gap-1 text-xs text-gray-500">
      <label htmlFor="completion-date">Completed:</label>
      <input
        id="completion-date"
        type="text"
        defaultValue={completionDate ?? ""}
        placeholder="YYYY-MM-DD"
        onBlur={(e) => onSubmit(e.target.value)}
        className="rounded border border-gray-300 bg-white px-2 py-0.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 w-28"
      />
    </div>
  );
}
