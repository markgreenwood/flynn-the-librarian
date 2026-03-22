import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { SortableBookList } from "./SortableBookList";
import type { ListItem, Tag } from "~/types";

const makeItem = (overrides: Partial<ListItem> = {}): ListItem => ({
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  completionDate: null,
  ownedOnKindle: false,
  tags: [],
  ...overrides,
});

function renderList(items: ListItem[], allTags: Tag[] = []) {
  const router = createMemoryRouter([
    { path: "/", element: <SortableBookList items={items} allTags={allTags} /> },
    { path: "/items/:id", action: async () => ({ ok: true }), element: null },
    { path: "/items/:id/tags", action: async () => ({ ok: true }), element: null },
    { path: "/items/reorder", action: async () => ({ ok: true }), element: null },
  ]);
  render(<RouterProvider router={router} />);
}

describe("SortableBookList", () => {
  it("renders empty state message when items is empty", async () => {
    renderList([]);
    expect(await screen.findByText(/your reading list is empty/i)).toBeInTheDocument();
  });

  it("renders items when provided", async () => {
    renderList([makeItem({ id: "1", title: "Dune" }), makeItem({ id: "2", title: "Foundation" })]);
    expect(await screen.findByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Foundation")).toBeInTheDocument();
  });

  it("renders a drag handle for each item", async () => {
    renderList([makeItem({ id: "1" }), makeItem({ id: "2" })]);
    const handles = await screen.findAllByRole("button", { name: /drag to reorder/i });
    expect(handles).toHaveLength(2);
  });

  it("renders a single item without error", async () => {
    renderList([makeItem({ id: "1", title: "Dune", author: "Frank Herbert" })]);
    expect(await screen.findByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Frank Herbert")).toBeInTheDocument();
  });
});
