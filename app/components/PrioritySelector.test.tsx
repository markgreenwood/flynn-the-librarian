import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { PrioritySelector } from "./PrioritySelector";

describe("PrioritySelector", () => {
  it("renders a select with the current priority selected", () => {
    render(<PrioritySelector priority="medium" onSubmit={vi.fn()} />);
    expect(screen.getByRole("combobox")).toHaveValue("medium");
  });

  it("renders all three priority options", () => {
    render(<PrioritySelector priority="medium" onSubmit={vi.fn()} />);
    expect(screen.getByRole("option", { name: "High" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Medium" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Low" })).toBeInTheDocument();
  });

  it("calls onSubmit with the new priority when changed", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PrioritySelector priority="medium" onSubmit={onSubmit} />);
    await user.selectOptions(screen.getByRole("combobox"), "high");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith("high");
  });

  it("reflects high priority", () => {
    render(<PrioritySelector priority="high" onSubmit={vi.fn()} />);
    expect(screen.getByRole("combobox")).toHaveValue("high");
  });

  it("reflects low priority", () => {
    render(<PrioritySelector priority="low" onSubmit={vi.fn()} />);
    expect(screen.getByRole("combobox")).toHaveValue("low");
  });
});
