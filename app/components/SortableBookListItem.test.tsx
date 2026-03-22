import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { SortableBookListItem } from "./SortableBookListItem";
import type { ListItem } from "~/types";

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

function renderItem(overrides: Partial<ListItem> = {}) {
  const item = makeItem(overrides);
  const router = createMemoryRouter([
    {
      path: "/",
      element: (
        <DndContext>
          <SortableContext items={[item.id]}>
            <SortableBookListItem item={item} allTags={[]} />
          </SortableContext>
        </DndContext>
      ),
    },
    { path: "/items/:id", action: async () => ({ ok: true }), element: null },
    { path: "/items/:id/tags", action: async () => ({ ok: true }), element: null },
  ]);
  render(<RouterProvider router={router} />);
}

describe("SortableBookListItem", () => {
  it("renders the drag handle button", async () => {
    renderItem();
    expect(await screen.findByRole("button", { name: /drag to reorder/i })).toBeInTheDocument();
  });

  it("renders the book title", async () => {
    renderItem({ title: "Foundation" });
    expect(await screen.findByText("Foundation")).toBeInTheDocument();
  });

  it("renders the book author", async () => {
    renderItem({ author: "Isaac Asimov" });
    expect(await screen.findByText("Isaac Asimov")).toBeInTheDocument();
  });

  it("renders a status selector", async () => {
    renderItem({ status: "reading" });
    expect(await screen.findByRole("combobox", { name: /status/i })).toHaveValue("reading");
  });
});
