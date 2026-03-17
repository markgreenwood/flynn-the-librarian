import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { TagSelector } from "./TagSelector";

const allTags = [
  { id: "t1", name: "Fiction" },
  { id: "t2", name: "Non-fiction" },
  { id: "t3", name: "Mystery" },
];

const assignedTags = [{ id: "t1", name: "Fiction" }];

function renderTagSelector() {
  const router = createMemoryRouter([
    {
      path: "/",
      element: <TagSelector itemId="item1" allTags={allTags} assignedTags={assignedTags} />,
    },
    { path: "/items/:id/tags", action: async () => ({ ok: true }), element: null },
  ]);
  render(<RouterProvider router={router} />);
}

describe("TagSelector", () => {
  it("renders assigned tags as chips", async () => {
    renderTagSelector();
    expect(await screen.findByText("Fiction")).toBeInTheDocument();
  });

  it("renders unassigned tags in the dropdown", async () => {
    const user = userEvent.setup();
    renderTagSelector();
    await user.click(await screen.findByRole("button", { name: /add tag/i }));
    expect(screen.getByRole("option", { name: "Non-fiction" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Mystery" })).toBeInTheDocument();
  });

  it("does not show assigned tags in the dropdown", async () => {
    const user = userEvent.setup();
    renderTagSelector();
    await user.click(await screen.findByRole("button", { name: /add tag/i }));
    expect(screen.queryByRole("option", { name: "Fiction" })).not.toBeInTheDocument();
  });

  it("renders a remove button for each assigned tag", async () => {
    renderTagSelector();
    expect(await screen.findByRole("button", { name: /remove fiction/i })).toBeInTheDocument();
  });

  it("calls the /items/:id/tags action when submitting via the action fn", async () => {
    const actionFn = vi.fn().mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    const router = createMemoryRouter([
      {
        path: "/",
        element: <TagSelector itemId="item1" allTags={allTags} assignedTags={assignedTags} />,
      },
      { path: "/items/:id/tags", action: actionFn, element: null },
    ]);
    render(<RouterProvider router={router} />);
    await user.click(await screen.findByRole("button", { name: /add tag/i }));
    await user.selectOptions(screen.getByRole("listbox"), "t2");
    expect(actionFn).toHaveBeenCalledOnce();
  });
});
