import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { BookListItem } from "./BookListItem";

const makeItem = (overrides = {}) => ({
  id: "1",
  title: "Dune",
  author: "Frank Herbert",
  status: "to_read",
  priority: "medium",
  ...overrides,
});

describe("BookListItem", () => {
  it("renders the title and author", () => {
    render(<BookListItem item={makeItem()} />);
    expect(screen.getByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Frank Herbert")).toBeInTheDocument();
  });

  it("renders the status label", () => {
    render(<BookListItem item={makeItem({ status: "to_read" })} />);
    expect(screen.getByText("To Read")).toBeInTheDocument();
  });

  it("renders reading status", () => {
    render(<BookListItem item={makeItem({ status: "reading" })} />);
    expect(screen.getByText("Reading")).toBeInTheDocument();
  });

  it("renders completed status", () => {
    render(<BookListItem item={makeItem({ status: "completed" })} />);
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("renders the priority label", () => {
    render(<BookListItem item={makeItem({ priority: "high" })} />);
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("renders medium priority", () => {
    render(<BookListItem item={makeItem({ priority: "medium" })} />);
    expect(screen.getByText("Medium")).toBeInTheDocument();
  });

  it("renders low priority", () => {
    render(<BookListItem item={makeItem({ priority: "low" })} />);
    expect(screen.getByText("Low")).toBeInTheDocument();
  });
});
