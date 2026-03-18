import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BookListItem } from "./BookListItem";
import type { ListItem, Tag } from "~/types";

interface SortableBookListItemProps {
  item: ListItem;
  allTags: Tag[];
}

export function SortableBookListItem({ item, allTags }: SortableBookListItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li ref={setNodeRef} style={style}>
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="mt-4 px-1 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing touch-none"
        >
          ⠿
        </button>
        <div className="flex-1 min-w-0">
          <BookListItem item={item} allTags={allTags} />
        </div>
      </div>
    </li>
  );
}
