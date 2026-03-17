import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { CompletionDate } from "./CompletionDate";

describe("CompletionDate", () => {
  it("renders nothing when status is not completed", () => {
    const { container } = render(
      <CompletionDate status="reading" completionDate={null} onSubmit={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders a date input when status is completed", () => {
    render(<CompletionDate status="completed" completionDate="2026-03-17" onSubmit={vi.fn()} />);
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("displays the current completion date", () => {
    render(<CompletionDate status="completed" completionDate="2026-03-17" onSubmit={vi.fn()} />);
    expect(screen.getByDisplayValue("2026-03-17")).toBeInTheDocument();
  });

  it("shows an empty date input when completionDate is null", () => {
    render(<CompletionDate status="completed" completionDate={null} onSubmit={vi.fn()} />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("");
  });

  it("calls onSubmit with the new date when changed", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CompletionDate status="completed" completionDate="2026-03-17" onSubmit={onSubmit} />);
    const input = screen.getByRole("textbox");
    await user.clear(input);
    await user.type(input, "2026-01-01");
    await user.tab();
    expect(onSubmit).toHaveBeenCalledWith("2026-01-01");
  });
});
