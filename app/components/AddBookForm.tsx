import { Form } from "react-router";
import type { BookSearchResult } from "~/lib/books/book-search-service";

interface AddBookFormErrors {
  title?: string;
  author?: string;
}

interface AddBookFormProps {
  errors?: AddBookFormErrors;
  prefill?: Pick<BookSearchResult, "title" | "author" | "coverUrl" | "description" | "isbn">;
  onCancel: () => void;
}

export function AddBookForm({ errors, prefill, onCancel }: AddBookFormProps) {
  return (
    <Form
      method="post"
      className="bg-white rounded-lg border border-gray-200 px-5 py-5 mb-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-gray-900">Add a Book</h2>

      {prefill?.coverUrl && (
        <img
          src={prefill.coverUrl}
          alt={prefill.title}
          className="w-16 h-24 object-cover rounded"
        />
      )}

      <div className="space-y-1">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={prefill?.title}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors?.title && (
          <p role="alert" className="text-sm text-red-600">
            {errors.title}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="author" className="block text-sm font-medium text-gray-700">
          Author <span className="text-red-500">*</span>
        </label>
        <input
          id="author"
          name="author"
          type="text"
          defaultValue={prefill?.author}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors?.author && (
          <p role="alert" className="text-sm text-red-600">
            {errors.author}
          </p>
        )}
      </div>

      {prefill?.coverUrl && <input type="hidden" name="coverUrl" value={prefill.coverUrl} />}
      {prefill?.description && (
        <input type="hidden" name="description" value={prefill.description} />
      )}
      {prefill?.isbn && <input type="hidden" name="isbn" value={prefill.isbn} />}

      <div className="flex justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Book
        </button>
      </div>
    </Form>
  );
}
