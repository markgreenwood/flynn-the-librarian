import { useRef, useState } from "react";
import { useFetcher } from "react-router";

type ImportResult = { imported: number; skipped: number } | { error: string } | null;

export function GoodreadsImport() {
  const fetcher = useFetcher<ImportResult>();
  const inputRef = useRef<HTMLInputElement>(null);
  // Track which fetcher.data value the user has dismissed.
  // When fetcher.data changes (new import), it won't match and the banner re-appears.
  const [dismissedData, setDismissedData] = useState<ImportResult>(null);

  const result = fetcher.data && fetcher.data !== dismissedData ? fetcher.data : null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("csv", file);
    fetcher.submit(formData, {
      method: "post",
      action: "/api/goodreads-import",
      encType: "multipart/form-data",
    });
    e.target.value = "";
  }

  const isLoading = fetcher.state !== "idle";

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Upload Goodreads CSV"
      />
      <button
        type="button"
        disabled={isLoading}
        onClick={() => inputRef.current?.click()}
        className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
      >
        {isLoading ? "Importing…" : "Import Goodreads CSV"}
      </button>

      {result && (
        <div
          className={`mt-2 flex items-center justify-between rounded-md px-3 py-2 text-sm ${
            "error" in result
              ? "bg-red-50 text-red-700 border border-red-200"
              : "bg-green-50 text-green-700 border border-green-200"
          }`}
        >
          <span>
            {"error" in result ? (
              result.error
            ) : (
              <>
                Imported {result.imported} {result.imported === 1 ? "book" : "books"}
                {result.skipped > 0 && (
                  <>
                    , skipped {result.skipped} {result.skipped === 1 ? "duplicate" : "duplicates"}
                  </>
                )}
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() => setDismissedData(fetcher.data ?? null)}
            className="ml-4 text-current opacity-60 hover:opacity-100"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
