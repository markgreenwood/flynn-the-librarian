import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { AppLayout } from "./Layout";

function renderLayout(children: React.ReactNode) {
  const router = createMemoryRouter([{ path: "/", element: <AppLayout>{children}</AppLayout> }]);
  render(<RouterProvider router={router} />);
}

describe("AppLayout", () => {
  it("renders the app name in the header", () => {
    renderLayout("content");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByText("Flynn the Librarian")).toBeInTheDocument();
  });

  it("renders children in the main area", () => {
    renderLayout("hello world");
    expect(screen.getByRole("main")).toHaveTextContent("hello world");
  });
});
