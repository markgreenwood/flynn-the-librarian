import type { BookSearchResult } from "~/lib/books/book-search-service";

interface BookSearchResultsProps {
  results: BookSearchResult[];
  onSelect: (result: BookSearchResult) => void;
}

export function BookSearchResults({ results, onSelect }: BookSearchResultsProps) {
  if (results.length === 0) return null;

  return (
    <ul className="mt-2 border border-gray-200 rounded-lg divide-y divide-gray-100 bg-white shadow-sm max-h-80 overflow-y-auto">
      {results.map((result, i) => (
        <li key={i}>
          <button
            type="button"
            onClick={() => onSelect(result)}
            className="w-full text-left px-4 py-3 hover:bg-blue-50 flex gap-3 items-start"
          >
            {result.coverUrl && (
              <img
                src={result.coverUrl}
                alt={result.title}
                className="w-10 h-14 object-cover rounded shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="font-medium text-gray-900 text-sm">{result.title}</p>
              <p className="text-xs text-gray-500">{result.author}</p>
              {result.description && (
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{result.description}</p>
              )}
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
