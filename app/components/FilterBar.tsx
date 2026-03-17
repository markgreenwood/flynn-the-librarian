import { useSearchParams } from "react-router";

interface Tag {
  id: string;
  name: string;
}

interface FilterBarProps {
  tags: Tag[];
}

export function FilterBar({ tags }: FilterBarProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") ?? "";
  const tagId = searchParams.get("tagId") ?? "";
  const sort = searchParams.get("sort") ?? "";

  function setParam(key: string, value: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-wrap gap-3 mb-4">
      <label className="sr-only" htmlFor="filter-status">
        Status
      </label>
      <select
        id="filter-status"
        aria-label="Status"
        value={status}
        onChange={(e) => setParam("status", e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">All Statuses</option>
        <option value="to_read">To Read</option>
        <option value="reading">Reading</option>
        <option value="completed">Completed</option>
      </select>

      <label className="sr-only" htmlFor="filter-tag">
        Tag
      </label>
      <select
        id="filter-tag"
        aria-label="Tag"
        value={tagId}
        onChange={(e) => setParam("tagId", e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">All Tags</option>
        {tags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {tag.name}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="filter-sort">
        Sort
      </label>
      <select
        id="filter-sort"
        aria-label="Sort"
        value={sort}
        onChange={(e) => setParam("sort", e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Default Order</option>
        <option value="priority">Sort by Priority</option>
      </select>
    </div>
  );
}
