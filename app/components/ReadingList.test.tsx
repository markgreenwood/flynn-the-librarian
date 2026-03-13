import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ReadingList } from "./ReadingList";

const makeItem = (overrides = {}) => ({
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  ...overrides,
});

describe("ReadingList", () => {
  it("shows empty state when no items", () => {
    render(<ReadingList items={[]} />);
    expect(screen.getByText(/your reading list is empty/i)).toBeInTheDocument();
  });

  it("renders item title and author", () => {
    render(<ReadingList items={[makeItem()]} />);
    expect(screen.getByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Frank Herbert")).toBeInTheDocument();
  });

  it("renders multiple items", () => {
    const items = [
      makeItem({ id: "1", title: "Dune" }),
      makeItem({ id: "2", title: "Foundation", author: "Isaac Asimov" }),
    ];
    render(<ReadingList items={items} />);
    expect(screen.getByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Foundation")).toBeInTheDocument();
  });
});
