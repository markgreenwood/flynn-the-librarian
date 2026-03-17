import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { PriorityBadge } from "./PriorityBadge";

describe("PriorityBadge", () => {
  it("renders High label for high priority", () => {
    render(<PriorityBadge priority="high" />);
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("renders Medium label for medium priority", () => {
    render(<PriorityBadge priority="medium" />);
    expect(screen.getByText("Medium")).toBeInTheDocument();
  });

  it("renders Low label for low priority", () => {
    render(<PriorityBadge priority="low" />);
    expect(screen.getByText("Low")).toBeInTheDocument();
  });

  it("applies red styling for high priority", () => {
    render(<PriorityBadge priority="high" />);
    expect(screen.getByText("High")).toHaveClass("bg-red-100");
  });

  it("applies yellow styling for medium priority", () => {
    render(<PriorityBadge priority="medium" />);
    expect(screen.getByText("Medium")).toHaveClass("bg-yellow-100");
  });

  it("applies green styling for low priority", () => {
    render(<PriorityBadge priority="low" />);
    expect(screen.getByText("Low")).toHaveClass("bg-green-100");
  });
});
