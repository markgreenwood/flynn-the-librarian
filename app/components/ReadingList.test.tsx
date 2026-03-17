import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { ReadingList } from "./ReadingList";

const makeItem = (overrides = {}) => ({
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  completionDate: null,
  ...overrides,
});

function renderList(items: ReturnType<typeof makeItem>[]) {
  const router = createMemoryRouter([
    { path: "/", element: <ReadingList items={items} allTags={[]} /> },
    { path: "/items/:id", action: async () => ({ ok: true }), element: null },
    { path: "/items/:id/tags", action: async () => ({ ok: true }), element: null },
  ]);
  render(<RouterProvider router={router} />);
}

describe("ReadingList", () => {
  it("shows empty state when no items", () => {
    renderList([]);
    expect(screen.getByText(/your reading list is empty/i)).toBeInTheDocument();
  });

  it("renders item title and author", async () => {
    renderList([makeItem()]);
    expect(await screen.findByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Frank Herbert")).toBeInTheDocument();
  });

  it("renders multiple items", async () => {
    const items = [
      makeItem({ id: "1", title: "Dune" }),
      makeItem({ id: "2", title: "Foundation", author: "Isaac Asimov" }),
    ];
    renderList(items);
    expect(await screen.findByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Foundation")).toBeInTheDocument();
  });
});
