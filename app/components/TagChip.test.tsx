import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { TagChip } from "./TagChip";

describe("TagChip", () => {
  it("renders the tag name", () => {
    render(<TagChip name="Fiction" />);
    expect(screen.getByText("Fiction")).toBeInTheDocument();
  });

  it("renders a remove button when onRemove is provided", () => {
    render(<TagChip name="Fiction" onRemove={vi.fn()} />);
    expect(screen.getByRole("button", { name: /remove fiction/i })).toBeInTheDocument();
  });

  it("does not render a remove button when onRemove is absent", () => {
    render(<TagChip name="Fiction" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("calls onRemove when remove button is clicked", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<TagChip name="Fiction" onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: /remove fiction/i }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
