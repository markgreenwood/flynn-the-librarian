import { useState } from "react";
import { redirect, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { prisma } from "~/lib/db/prisma.server";
import { SortableBookList } from "~/components/SortableBookList";
import { AddBookForm } from "~/components/AddBookForm";
import { BookSearch } from "~/components/BookSearch";
import { TagManager } from "~/components/TagManager";
import { FilterBar } from "~/components/FilterBar";
import { GoodreadsImport } from "~/components/GoodreadsImport";
import type { BookSearchResult } from "~/lib/books/book-search-service";
import { PRIORITY_ORDER } from "~/constants";
import type { Priority, Status } from "~/types";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Flynn the Librarian" },
    { name: "description", content: "Your personal reading list manager." },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status") ?? "";
  const tagIdFilter = url.searchParams.get("tagId") ?? "";
  const sort = url.searchParams.get("sort") ?? "";

  const where = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(tagIdFilter ? { tags: { some: { tagId: tagIdFilter } } } : {}),
  };

  const [rawItems, tags] = await Promise.all([
    prisma.item.findMany({
      where,
      orderBy: { globalPosition: "asc" },
      include: {
        tags: { include: { tag: true } },
        tagOrders: { where: tagIdFilter ? { tagId: tagIdFilter } : undefined },
      },
    }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  const items = rawItems.map((item) => ({
    ...item,
    status: item.status as Status,
    priority: item.priority as Priority,
    tags: item.tags.map((it) => it.tag),
  }));

  if (tagIdFilter && sort !== "priority") {
    items.sort((a, b) => (a.tagOrders[0]?.position ?? 999) - (b.tagOrders[0]?.position ?? 999));
  }

  if (sort === "priority") {
    items.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  }

  return { items, tags };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const title = formData.get("title")?.toString().trim() ?? "";
  const author = formData.get("author")?.toString().trim() ?? "";
  const coverUrl = formData.get("coverUrl")?.toString() || null;
  const description = formData.get("description")?.toString() || null;
  const isbn = formData.get("isbn")?.toString() || null;

  const errors: { title?: string; author?: string } = {};
  if (!title) errors.title = "Title is required";
  if (!author) errors.author = "Author is required";

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const maxPositionItem = await prisma.item.findFirst({
    orderBy: { globalPosition: "desc" },
    select: { globalPosition: true },
  });
  const globalPosition = (maxPositionItem?.globalPosition ?? -1) + 1;

  await prisma.item.create({
    data: { title, author, coverUrl, description, isbn, globalPosition },
  });
  return redirect("/");
}

export default function Home() {
  const { items, tags } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const [showForm, setShowForm] = useState(false);
  const [showTagManager, setShowTagManager] = useState(false);
  const [prefill, setPrefill] = useState<BookSearchResult | null>(null);

  const isFormOpen = showForm || Boolean(actionData?.errors);

  function handleSearchSelect(result: BookSearchResult) {
    setPrefill(result);
    setShowForm(true);
  }

  function handleCancel() {
    setShowForm(false);
    setPrefill(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-700">My Books</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTagManager((v) => !v)}
            className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Tags
          </button>
          <GoodreadsImport />
          {!isFormOpen && (
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              + Add Book
            </button>
          )}
        </div>
      </div>

      {showTagManager && <TagManager tags={tags} />}

      {!isFormOpen && <BookSearch onSelect={handleSearchSelect} />}

      {isFormOpen && (
        <AddBookForm
          prefill={prefill ?? undefined}
          errors={actionData?.errors}
          onCancel={handleCancel}
        />
      )}

      <FilterBar tags={tags} />

      <SortableBookList items={items} allTags={tags} />
    </div>
  );
}
