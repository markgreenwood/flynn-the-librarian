import { useState } from "react";
import { redirect, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { prisma } from "~/lib/db/prisma.server";
import { SortableBookList } from "~/components/SortableBookList";
import { AddBookForm } from "~/components/AddBookForm";
import { BookSearch } from "~/components/BookSearch";
import { TagManager } from "~/components/TagManager";
import { FilterBar } from "~/components/FilterBar";
import type { BookSearchResult } from "~/lib/books/book-search-service";

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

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
    tagIdFilter
      ? prisma.item.findMany({
          where,
          orderBy: { globalPosition: "asc" },
          include: {
            tags: { include: { tag: true } },
            tagOrders: { where: { tagId: tagIdFilter } },
          },
        })
      : prisma.item.findMany({
          where,
          orderBy: { globalPosition: "asc" },
          include: { tags: { include: { tag: true } } },
        }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  const items = rawItems.map((item) => ({
    ...item,
    tags: item.tags.map((it) => it.tag),
  }));

  // Per-tag ordering when filtered by tag (unless priority sort overrides)
  if (tagIdFilter && sort !== "priority") {
    (items as Array<(typeof items)[number] & { tagOrders?: { position: number }[] }>).sort(
      (a, b) => (a.tagOrders?.[0]?.position ?? 999) - (b.tagOrders?.[0]?.position ?? 999),
    );
  }

  if (sort === "priority") {
    items.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3));
  }

  return { items, tags };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const title = formData.get("title")?.toString().trim() ?? "";
  const author = formData.get("author")?.toString().trim() ?? "";
  const coverUrl = formData.get("coverUrl")?.toString() || null;
  const description = formData.get("description")?.toString() || null;

  const errors: { title?: string; author?: string } = {};
  if (!title) errors.title = "Title is required";
  if (!author) errors.author = "Author is required";

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  await prisma.item.create({ data: { title, author, coverUrl, description } });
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
