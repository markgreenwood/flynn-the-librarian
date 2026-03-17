import { BookListItem } from "./BookListItem";

interface Tag {
  id: string;
  name: string;
}

interface ReadingListItem {
  id: string;
  title: string;
  author: string;
  status: string;
  priority: string;
  completionDate?: string | null;
  tags?: Tag[];
}

interface ReadingListProps {
  items: ReadingListItem[];
  allTags?: Tag[];
}

export function ReadingList({ items, allTags = [] }: ReadingListProps) {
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
        <li key={item.id}>
          <BookListItem item={item} allTags={allTags} />
        </li>
      ))}
    </ul>
  );
}
