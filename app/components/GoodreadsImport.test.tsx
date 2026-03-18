import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router";
import { GoodreadsImport } from "./GoodreadsImport";

type ActionData = { imported: number; skipped: number } | { error: string };

function renderGoodreadsImport(actionData?: ActionData) {
  const router = createMemoryRouter([
    {
      path: "/",
      element: <GoodreadsImport />,
    },
    {
      path: "/api/goodreads-import",
      action: () => actionData ?? { imported: 0, skipped: 0 },
    },
  ]);
  render(<RouterProvider router={router} />);
  return router;
}

async function uploadFile(filename = "export.csv", content = "data") {
  const file = new File([content], filename, { type: "text/csv" });
  const input = screen.getByLabelText("Upload Goodreads CSV");
  await userEvent.upload(input, file);
}

describe("GoodreadsImport", () => {
  it('renders "Import Goodreads CSV" button', async () => {
    renderGoodreadsImport();
    expect(
      await screen.findByRole("button", { name: /import goodreads csv/i }),
    ).toBeInTheDocument();
  });

  it("shows success banner after successful import", async () => {
    renderGoodreadsImport({ imported: 3, skipped: 1 });
    await uploadFile();
    await waitFor(() => {
      expect(screen.getByText(/imported 3 books/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/skipped 1 duplicate/i)).toBeInTheDocument();
  });

  it("shows error banner when action returns error", async () => {
    renderGoodreadsImport({ error: "No file provided" });
    await uploadFile();
    await waitFor(() => {
      expect(screen.getByText("No file provided")).toBeInTheDocument();
    });
  });

  it("dismiss button removes the banner", async () => {
    renderGoodreadsImport({ imported: 3, skipped: 1 });
    await uploadFile();
    await waitFor(() => screen.getByText(/imported 3 books/i));
    await userEvent.click(screen.getByRole("button", { name: /dismiss/i }));
    expect(screen.queryByText(/imported/i)).not.toBeInTheDocument();
  });

  it('uses singular "book" when imported count is 1', async () => {
    renderGoodreadsImport({ imported: 1, skipped: 1 });
    await uploadFile();
    await waitFor(() => {
      expect(screen.getByText(/imported 1 book\b/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/skipped 1 duplicate\b/i)).toBeInTheDocument();
  });

  it('uses plural "books" when imported count is 2', async () => {
    renderGoodreadsImport({ imported: 2, skipped: 2 });
    await uploadFile();
    await waitFor(() => {
      expect(screen.getByText(/imported 2 books/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/skipped 2 duplicates/i)).toBeInTheDocument();
  });
});
