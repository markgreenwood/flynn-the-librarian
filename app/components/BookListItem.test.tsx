import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { BookListItem } from "./BookListItem";

const makeItem = (overrides = {}) => ({
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  completionDate: null,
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
    expect(await screen.findByRole("combobox")).toHaveValue("to_read");
  });

  it("reflects reading status in selector", async () => {
    renderItem({ status: "reading" });
    expect(await screen.findByRole("combobox")).toHaveValue("reading");
  });

  it("reflects completed status in selector", async () => {
    renderItem({ status: "completed" });
    expect(await screen.findByRole("combobox")).toHaveValue("completed");
  });

  it("renders the priority label", async () => {
    renderItem({ priority: "high" });
    expect(await screen.findByText("High")).toBeInTheDocument();
  });

  it("renders medium priority", async () => {
    renderItem({ priority: "medium" });
    expect(await screen.findByText("Medium")).toBeInTheDocument();
  });

  it("renders low priority", async () => {
    renderItem({ priority: "low" });
    expect(await screen.findByText("Low")).toBeInTheDocument();
  });

  it("shows completion date input when status is completed", async () => {
    renderItem({ status: "completed", completionDate: "2026-03-17" });
    expect(await screen.findByDisplayValue("2026-03-17")).toBeInTheDocument();
  });

  it("does not show completion date when status is not completed", async () => {
    renderItem({ status: "to_read" });
    await screen.findByRole("combobox");
    expect(screen.queryByLabelText(/completed/i)).not.toBeInTheDocument();
  });
});
