import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useFetcher: vi.fn() };
});

import { render, screen, fireEvent } from "@testing-library/react";
import { useFetcher, createMemoryRouter, RouterProvider } from "react-router";
import type { FetcherWithComponents } from "react-router";
import { AvailabilityChecker } from "./AvailabilityChecker";
import type { LibbyResult } from "~/lib/availability/overdrive-service";
import type { CatalogResult } from "~/lib/availability/bibliocommons-service";
import type { OreillyResult } from "~/lib/availability/oreilly-service";

interface AvailabilityData {
  libby: LibbyResult | null;
  catalog: CatalogResult | null;
  oreilly: OreillyResult | null;
}

function setFetcher(overrides: {
  state?: "idle" | "loading" | "submitting";
  data?: AvailabilityData | undefined;
}) {
  const load = vi.fn();
  vi.mocked(useFetcher).mockReturnValue({
    state: "idle",
    data: undefined,
    load,
    submit: vi.fn(),
    Form: () => null,
    formAction: undefined,
    formData: undefined,
    formEncType: undefined,
    formMethod: undefined,
    ...overrides,
  } as unknown as FetcherWithComponents<AvailabilityData>);
  return { load };
}

function renderChecker() {
  const router = createMemoryRouter([
    { path: "/", element: <AvailabilityChecker itemId="item-1" /> },
    { path: "/settings", element: <div>Settings</div> },
  ]);
  render(<RouterProvider router={router} />);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("AvailabilityChecker", () => {
  it("renders the check availability button initially", async () => {
    setFetcher({ state: "idle", data: undefined });
    renderChecker();
    expect(await screen.findByRole("button", { name: /check availability/i })).toBeInTheDocument();
  });

  it("calls fetcher.load when the button is clicked", async () => {
    const { load } = setFetcher({ state: "idle", data: undefined });
    renderChecker();
    fireEvent.click(await screen.findByRole("button", { name: /check availability/i }));
    expect(load).toHaveBeenCalledWith("/api/availability?itemId=item-1");
  });

  it("renders loading text when fetcher is loading", async () => {
    setFetcher({ state: "loading", data: undefined });
    renderChecker();
    expect(await screen.findByText(/checking availability/i)).toBeInTheDocument();
  });

  it("renders a settings link when both libby and catalog are null", async () => {
    setFetcher({ state: "idle", data: { libby: null, catalog: null, oreilly: null } });
    renderChecker();
    expect(await screen.findByRole("link", { name: /configure in settings/i })).toBeInTheDocument();
  });

  it("renders available status when libby reports availability", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: {
          found: true,
          available: true,
          copiesOwned: 3,
          copiesAvailable: 2,
          url: null,
          waitlistWeeks: null,
        },
        catalog: null,
        oreilly: null,
      },
    });
    renderChecker();
    expect(await screen.findByText(/available on libby/i)).toBeInTheDocument();
  });

  it("renders waitlist info when libby has a wait", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: {
          found: true,
          available: false,
          copiesOwned: 3,
          copiesAvailable: 0,
          url: null,
          waitlistWeeks: 4,
        },
        catalog: null,
        oreilly: null,
      },
    });
    renderChecker();
    expect(await screen.findByText(/libby waitlist/i)).toBeInTheDocument();
  });

  it("renders not-found when libby cannot locate the book", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: {
          found: false,
          available: false,
          copiesOwned: 0,
          copiesAvailable: 0,
          url: null,
          waitlistWeeks: null,
        },
        catalog: null,
        oreilly: null,
      },
    });
    renderChecker();
    expect(await screen.findByText(/not in libby collection/i)).toBeInTheDocument();
  });

  it("renders catalog availability when catalog has copies", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: null,
        catalog: {
          found: true,
          copiesAvailable: 3,
          copiesTotal: 5,
          holdsCount: null,
          url: null,
          branches: [],
        },
        oreilly: null,
      },
    });
    renderChecker();
    expect(await screen.findByText(/available at library/i)).toBeInTheDocument();
  });

  it("renders a settings link when all three are null", async () => {
    setFetcher({ state: "idle", data: { libby: null, catalog: null, oreilly: null } });
    renderChecker();
    expect(await screen.findByRole("link", { name: /configure in settings/i })).toBeInTheDocument();
  });

  it("renders 'Available on O'Reilly' when oreilly.found is true", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: null,
        catalog: null,
        oreilly: { found: true, url: "https://learning.oreilly.com/library/view/slug/isbn/" },
      },
    });
    renderChecker();
    expect(await screen.findByText(/available on o'reilly/i)).toBeInTheDocument();
  });

  it("renders 'Not on O'Reilly Learning' when oreilly.found is false", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: null,
        catalog: null,
        oreilly: { found: false, url: null },
      },
    });
    renderChecker();
    expect(await screen.findByText(/not on o'reilly learning/i)).toBeInTheDocument();
  });

  it("renders both libby and oreilly rows when both are non-null", async () => {
    setFetcher({
      state: "idle",
      data: {
        libby: {
          found: true,
          available: true,
          copiesOwned: 1,
          copiesAvailable: 1,
          url: null,
          waitlistWeeks: null,
        },
        catalog: null,
        oreilly: { found: true, url: "https://learning.oreilly.com/library/view/slug/isbn/" },
      },
    });
    renderChecker();
    expect(await screen.findByText(/available on libby/i)).toBeInTheDocument();
    expect(await screen.findByText(/available on o'reilly/i)).toBeInTheDocument();
  });
});
