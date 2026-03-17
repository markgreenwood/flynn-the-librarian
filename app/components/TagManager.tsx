import { useFetcher } from "react-router";

interface Tag {
  id: string;
  name: string;
}

interface TagManagerProps {
  tags: Tag[];
}

export function TagManager({ tags }: TagManagerProps) {
  const createFetcher = useFetcher();
  const deleteFetcher = useFetcher();

  return (
    <div className="bg-white rounded-lg border border-gray-200 px-5 py-4 space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">Manage Tags</h3>

      <ul className="space-y-1">
        {tags.map((tag) => (
          <li key={tag.id} className="flex items-center justify-between">
            <span className="text-sm text-gray-800">{tag.name}</span>
            <button
              type="button"
              aria-label={`Delete ${tag.name}`}
              onClick={() =>
                deleteFetcher.submit(
                  { intent: "delete-tag", tagId: tag.id },
                  { method: "post", action: "/tags" },
                )
              }
              className="text-xs text-red-500 hover:text-red-700"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <createFetcher.Form method="post" action="/tags" className="flex gap-2">
        <input type="hidden" name="intent" value="create-tag" />
        <input
          name="name"
          type="text"
          placeholder="New tag…"
          className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-3 py-1.5 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Tag
        </button>
      </createFetcher.Form>
    </div>
  );
}
