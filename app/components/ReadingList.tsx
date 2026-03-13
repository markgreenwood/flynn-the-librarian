interface ReadingListItem {
  id: string;
  title: string;
  author: string;
  status: string;
}

interface ReadingListProps {
  items: ReadingListItem[];
}

export function ReadingList({ items }: ReadingListProps) {
  if (items.length === 0) {
    return (
      <p className="text-gray-500 text-center py-12">
        Your reading list is empty. Add a book to get started!
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="bg-white rounded-lg border border-gray-200 px-5 py-4">
          <p className="font-medium text-gray-900">{item.title}</p>
          <p className="text-sm text-gray-500">{item.author}</p>
        </li>
      ))}
    </ul>
  );
}
