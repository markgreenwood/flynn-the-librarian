import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { AppLayout } from "./Layout";

describe("AppLayout", () => {
  it("renders the app name in the header", () => {
    render(<AppLayout>content</AppLayout>);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByText("Flynn the Librarian")).toBeInTheDocument();
  });

  it("renders children in the main area", () => {
    render(<AppLayout>hello world</AppLayout>);
    expect(screen.getByRole("main")).toHaveTextContent("hello world");
  });
});
