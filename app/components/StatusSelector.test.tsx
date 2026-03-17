import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { StatusSelector } from "./StatusSelector";

describe("StatusSelector", () => {
  it("renders a select element with the current status selected", () => {
    render(<StatusSelector itemId="1" status="to_read" onSubmit={vi.fn()} />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveValue("to_read");
  });

  it("renders all three status options", () => {
    render(<StatusSelector itemId="1" status="to_read" onSubmit={vi.fn()} />);
    expect(screen.getByRole("option", { name: "To Read" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Reading" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Completed" })).toBeInTheDocument();
  });

  it("calls onSubmit with the new status when changed", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<StatusSelector itemId="1" status="to_read" onSubmit={onSubmit} />);
    await user.selectOptions(screen.getByRole("combobox"), "reading");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith("reading");
  });

  it("reflects reading status", () => {
    render(<StatusSelector itemId="1" status="reading" onSubmit={vi.fn()} />);
    expect(screen.getByRole("combobox")).toHaveValue("reading");
  });

  it("reflects completed status", () => {
    render(<StatusSelector itemId="1" status="completed" onSubmit={vi.fn()} />);
    expect(screen.getByRole("combobox")).toHaveValue("completed");
  });
});
