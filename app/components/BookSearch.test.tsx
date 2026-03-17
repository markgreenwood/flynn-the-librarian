import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { BookSearch } from "./BookSearch";
import type { BookSearchResult } from "~/lib/books/book-search-service";

const makeResult = (overrides: Partial<BookSearchResult> = {}): BookSearchResult => ({
  title: "Dune",
  author: "Frank Herbert",
  coverUrl: null,
  description: null,
  ...overrides,
});

function renderBookSearch(onSelect = vi.fn()) {
  const router = createMemoryRouter([
    {
      path: "/",
      element: <BookSearch onSelect={onSelect} />,
    },
    {
      path: "/api/book-search",
      loader: () => ({ results: [makeResult()] }),
    },
  ]);
  render(<RouterProvider router={router} />);
  return { onSelect };
}

describe("BookSearch", () => {
  it("renders a search input", async () => {
    renderBookSearch();
    expect(await screen.findByRole("searchbox")).toBeInTheDocument();
  });

  it("renders a search button", async () => {
    renderBookSearch();
    expect(await screen.findByRole("button", { name: /search/i })).toBeInTheDocument();
  });

  it("shows results after searching", async () => {
    const user = userEvent.setup();
    renderBookSearch();
    await user.type(await screen.findByRole("searchbox"), "dune");
    await user.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => {
      expect(screen.getByText("Dune")).toBeInTheDocument();
    });
  });

  it("calls onSelect when a result is clicked", async () => {
    const user = userEvent.setup();
    const { onSelect } = renderBookSearch();
    await user.type(await screen.findByRole("searchbox"), "dune");
    await user.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText("Dune"));
    await user.click(screen.getByText("Dune"));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(makeResult());
  });
});
