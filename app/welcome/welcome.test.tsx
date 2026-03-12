import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Welcome } from "./welcome";

describe("Welcome", () => {
  it("renders the welcome message", () => {
    render(<Welcome />);
    expect(screen.getByText("Welcome to Flynn the Librarian!")).toBeInTheDocument();
  });
});
