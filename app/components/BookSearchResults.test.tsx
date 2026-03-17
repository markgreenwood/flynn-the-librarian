import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { BookSearchResults } from "./BookSearchResults";
import type { BookSearchResult } from "~/lib/books/book-search-service";

const makeResult = (overrides: Partial<BookSearchResult> = {}): BookSearchResult => ({
  title: "Dune",
  author: "Frank Herbert",
  coverUrl: null,
  description: "A science fiction novel",
  ...overrides,
});

describe("BookSearchResults", () => {
  it("renders nothing when results are empty", () => {
    const { container } = render(<BookSearchResults results={[]} onSelect={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders a result card for each result", () => {
    const results = [
      makeResult({ title: "Dune", author: "Frank Herbert" }),
      makeResult({ title: "Foundation", author: "Isaac Asimov" }),
    ];
    render(<BookSearchResults results={results} onSelect={vi.fn()} />);
    expect(screen.getByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("Frank Herbert")).toBeInTheDocument();
    expect(screen.getByText("Foundation")).toBeInTheDocument();
    expect(screen.getByText("Isaac Asimov")).toBeInTheDocument();
  });

  it("calls onSelect with the result when a card is clicked", async () => {
    const user = userEvent.setup();
    const result = makeResult({ title: "Dune" });
    const onSelect = vi.fn();
    render(<BookSearchResults results={[result]} onSelect={onSelect} />);
    await user.click(screen.getByText("Dune"));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(result);
  });

  it("renders description when provided", () => {
    const result = makeResult({ description: "Epic science fiction" });
    render(<BookSearchResults results={[result]} onSelect={vi.fn()} />);
    expect(screen.getByText("Epic science fiction")).toBeInTheDocument();
  });

  it("renders a cover image when coverUrl is provided", () => {
    const result = makeResult({ coverUrl: "https://example.com/cover.jpg", title: "Dune" });
    render(<BookSearchResults results={[result]} onSelect={vi.fn()} />);
    const img = screen.getByRole("img", { name: /dune/i });
    expect(img).toHaveAttribute("src", "https://example.com/cover.jpg");
  });

  it("does not render an img element when coverUrl is null", () => {
    const result = makeResult({ coverUrl: null });
    render(<BookSearchResults results={[result]} onSelect={vi.fn()} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
