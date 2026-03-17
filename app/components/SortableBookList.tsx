import { useEffect, useState } from "react";
import { useFetcher, useSearchParams } from "react-router";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { SortableBookListItem } from "./SortableBookListItem";

interface Tag {
  id: string;
  name: string;
}

interface ListItem {
  id: string;
  title: string;
  author: string;
  status: string;
  priority: string;
  completionDate?: string | null;
  tags?: Tag[];
}

interface SortableBookListProps {
  items: ListItem[];
  allTags: Tag[];
}

export function SortableBookList({ items: serverItems, allTags }: SortableBookListProps) {
  const [items, setItems] = useState(serverItems);
  const fetcher = useFetcher();
  const [searchParams] = useSearchParams();
  const tagId = searchParams.get("tagId") ?? "";

  // Sync local state when the server returns updated item data
  useEffect(() => {
    setItems(serverItems);
  }, [serverItems]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);

    setItems(reordered);
    fetcher.submit(
      {
        orderedIds: JSON.stringify(reordered.map((i) => i.id)),
        ...(tagId ? { tagId } : {}),
      },
      { method: "post", action: "/items/reorder" },
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-gray-500 text-center py-12">
        Your reading list is empty. Add a book to get started!
      </p>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <ul className="space-y-3">
          {items.map((item) => (
            <SortableBookListItem key={item.id} item={item} allTags={allTags} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
