import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { TagManager } from "./TagManager";

const makeTags = () => [
  { id: "1", name: "Fiction" },
  { id: "2", name: "Non-fiction" },
];

function renderTagManager(tags = makeTags()) {
  const router = createMemoryRouter([
    { path: "/", element: <TagManager tags={tags} /> },
    { path: "/tags", action: async () => ({ ok: true }), element: null },
  ]);
  render(<RouterProvider router={router} />);
}

describe("TagManager", () => {
  it("renders all existing tags", async () => {
    renderTagManager();
    expect(await screen.findByText("Fiction")).toBeInTheDocument();
    expect(screen.getByText("Non-fiction")).toBeInTheDocument();
  });

  it("renders a create tag input", async () => {
    renderTagManager();
    expect(await screen.findByPlaceholderText(/new tag/i)).toBeInTheDocument();
  });

  it("renders a delete button for each tag", async () => {
    renderTagManager();
    const deleteButtons = await screen.findAllByRole("button", { name: /delete/i });
    expect(deleteButtons).toHaveLength(2);
  });

  it("calls the /tags action when the create form is submitted", async () => {
    const user = userEvent.setup();
    const actionFn = vi.fn().mockResolvedValue({ ok: true });
    const router = createMemoryRouter([
      { path: "/", element: <TagManager tags={[]} /> },
      { path: "/tags", action: actionFn, element: null },
    ]);
    render(<RouterProvider router={router} />);
    const input = await screen.findByPlaceholderText(/new tag/i);
    await user.type(input, "Mystery");
    await user.click(screen.getByRole("button", { name: /add tag/i }));
    expect(actionFn).toHaveBeenCalledOnce();
  });
});
