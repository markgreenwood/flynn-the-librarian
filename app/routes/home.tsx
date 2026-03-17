import { useState } from "react";
import { redirect, useActionData, useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { prisma } from "~/lib/db/prisma.server";
import { ReadingList } from "~/components/ReadingList";
import { AddBookForm } from "~/components/AddBookForm";
import { BookSearch } from "~/components/BookSearch";
import type { BookSearchResult } from "~/lib/books/book-search-service";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Flynn the Librarian" },
    { name: "description", content: "Your personal reading list manager." },
  ];
}

export async function loader() {
  const items = await prisma.item.findMany({
    orderBy: { globalPosition: "asc" },
  });
  return { items };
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
  const { items } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const [showForm, setShowForm] = useState(false);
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
        {!isFormOpen && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            + Add Book
          </button>
        )}
      </div>

      {!isFormOpen && <BookSearch onSelect={handleSearchSelect} />}

      {isFormOpen && (
        <AddBookForm
          prefill={prefill ?? undefined}
          errors={actionData?.errors}
          onCancel={handleCancel}
        />
      )}

      <ReadingList items={items} />
    </div>
  );
}
