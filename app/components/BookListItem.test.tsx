import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { BookListItem } from "./BookListItem";
import type { ListItem } from "~/types";

const makeItem = (overrides: Partial<ListItem> = {}): ListItem => ({
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  completionDate: null,
  ownedOnKindle: false,
  ...overrides,
});

function renderItem(overrides = {}) {
  const router = createMemoryRouter([
    { path: "/", element: <BookListItem item={makeItem(overrides)} allTags={[]} /> },
    { path: "/items/:id", action: async () => ({ ok: true }), element: null },
    { path: "/items/:id/tags", action: async () => ({ ok: true }), element: null },
  ]);
  render(<RouterProvider router={router} />);
}

describe("BookListItem", () => {
  it("renders the title and author", async () => {
    renderItem();
    expect(await screen.findByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Frank Herbert")).toBeInTheDocument();
  });

  it("renders a status selector with the current status", async () => {
    renderItem({ status: "to_read" });
    expect(await screen.findByRole("combobox", { name: /status/i })).toHaveValue("to_read");
  });

  it("reflects reading status in selector", async () => {
    renderItem({ status: "reading" });
    expect(await screen.findByRole("combobox", { name: /status/i })).toHaveValue("reading");
  });

  it("reflects completed status in selector", async () => {
    renderItem({ status: "completed" });
    expect(await screen.findByRole("combobox", { name: /status/i })).toHaveValue("completed");
  });

  it("renders a priority selector with the current priority", async () => {
    renderItem({ priority: "high" });
    expect(await screen.findByRole("combobox", { name: /priority/i })).toHaveValue("high");
  });

  it("reflects medium priority in selector", async () => {
    renderItem({ priority: "medium" });
    expect(await screen.findByRole("combobox", { name: /priority/i })).toHaveValue("medium");
  });

  it("reflects low priority in selector", async () => {
    renderItem({ priority: "low" });
    expect(await screen.findByRole("combobox", { name: /priority/i })).toHaveValue("low");
  });

  it("shows completion date input when status is completed", async () => {
    renderItem({ status: "completed", completionDate: "2026-03-17" });
    expect(await screen.findByDisplayValue("2026-03-17")).toBeInTheDocument();
  });

  it("does not show completion date when status is not completed", async () => {
    renderItem({ status: "to_read" });
    await screen.findByRole("combobox", { name: /status/i });
    expect(screen.queryByLabelText(/completed/i)).not.toBeInTheDocument();
  });
});
