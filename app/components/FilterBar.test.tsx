import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { FilterBar } from "./FilterBar";

const tags = [
  { id: "t1", name: "Fiction" },
  { id: "t2", name: "Non-fiction" },
];

function renderFilterBar(initialSearch = "") {
  const router = createMemoryRouter([{ path: "/", element: <FilterBar tags={tags} /> }], {
    initialEntries: [`/${initialSearch}`],
  });
  render(<RouterProvider router={router} />);
  return router;
}

describe("FilterBar", () => {
  it("renders a status filter select", async () => {
    renderFilterBar();
    expect(await screen.findByRole("combobox", { name: /status/i })).toBeInTheDocument();
  });

  it("renders all status options", async () => {
    renderFilterBar();
    await screen.findByRole("combobox", { name: /status/i });
    expect(screen.getByRole("option", { name: /all statuses/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "To Read" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Reading" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Completed" })).toBeInTheDocument();
  });

  it("renders tag filter options from props", async () => {
    renderFilterBar();
    await screen.findByRole("combobox", { name: /tag/i });
    expect(screen.getByRole("option", { name: "Fiction" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Non-fiction" })).toBeInTheDocument();
  });

  it("renders a sort select", async () => {
    renderFilterBar();
    expect(await screen.findByRole("combobox", { name: /sort/i })).toBeInTheDocument();
  });

  it("reflects current status from URL params", async () => {
    renderFilterBar("?status=reading");
    expect(await screen.findByRole("combobox", { name: /status/i })).toHaveValue("reading");
  });

  it("reflects current tag from URL params", async () => {
    renderFilterBar("?tagId=t1");
    expect(await screen.findByRole("combobox", { name: /tag/i })).toHaveValue("t1");
  });

  it("reflects current sort from URL params", async () => {
    renderFilterBar("?sort=priority");
    expect(await screen.findByRole("combobox", { name: /sort/i })).toHaveValue("priority");
  });

  it("updates URL when status changes", async () => {
    const user = userEvent.setup();
    const router = renderFilterBar();
    await user.selectOptions(await screen.findByRole("combobox", { name: /status/i }), "completed");
    expect(router.state.location.search).toContain("status=completed");
  });

  it("updates URL when tag changes", async () => {
    const user = userEvent.setup();
    const router = renderFilterBar();
    await user.selectOptions(await screen.findByRole("combobox", { name: /tag/i }), "t2");
    expect(router.state.location.search).toContain("tagId=t2");
  });

  it("updates URL when sort changes", async () => {
    const user = userEvent.setup();
    const router = renderFilterBar();
    await user.selectOptions(await screen.findByRole("combobox", { name: /sort/i }), "priority");
    expect(router.state.location.search).toContain("sort=priority");
  });
});
