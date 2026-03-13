import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { AddBookForm } from "./AddBookForm";

function renderForm(
  props: { errors?: { title?: string; author?: string }; onCancel?: () => void } = {},
) {
  const onCancel = props.onCancel ?? vi.fn();
  const router = createMemoryRouter([
    { path: "/", element: <AddBookForm errors={props.errors} onCancel={onCancel} /> },
  ]);
  render(<RouterProvider router={router} />);
  return { onCancel };
}

describe("AddBookForm", () => {
  it("renders title and author inputs", () => {
    renderForm();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/author/i)).toBeInTheDocument();
  });

  it("renders Add Book submit button", () => {
    renderForm();
    expect(screen.getByRole("button", { name: /add book/i })).toBeInTheDocument();
  });

  it("renders Cancel button", () => {
    renderForm();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
  });

  it("calls onCancel when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm();
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("shows title validation error when provided", () => {
    renderForm({ errors: { title: "Title is required" } });
    expect(screen.getByText("Title is required")).toBeInTheDocument();
  });

  it("shows author validation error when provided", () => {
    renderForm({ errors: { author: "Author is required" } });
    expect(screen.getByText("Author is required")).toBeInTheDocument();
  });

  it("does not show errors when none are provided", () => {
    renderForm();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
