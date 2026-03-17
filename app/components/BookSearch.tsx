import { useState } from "react";
import { useFetcher } from "react-router";
import type { BookSearchResult } from "~/lib/books/book-search-service";
import { BookSearchResults } from "./BookSearchResults";

interface BookSearchProps {
  onSelect: (result: BookSearchResult) => void;
}

export function BookSearch({ onSelect }: BookSearchProps) {
  const [query, setQuery] = useState("");
  const fetcher = useFetcher<{ results: BookSearchResult[] }>();

  const results = fetcher.data?.results ?? [];

  function handleSearch() {
    if (!query.trim()) return;
    fetcher.load(`/api/book-search?q=${encodeURIComponent(query)}`);
  }

  function handleSelect(result: BookSearchResult) {
    onSelect(result);
    setQuery("");
  }

  return (
    <div className="relative mb-4">
      <div className="flex gap-2">
        <input
          type="search"
          role="searchbox"
          aria-label="Search for books"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search by title, author, or ISBN…"
          className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={handleSearch}
          className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Search
        </button>
      </div>
      <BookSearchResults results={results} onSelect={handleSelect} />
    </div>
  );
}
