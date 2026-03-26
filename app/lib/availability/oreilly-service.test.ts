import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkOreillyAvailability } from "./oreilly-service";

function makeFetch(ok: boolean, body: unknown) {
  return vi.fn().mockResolvedValue({
    ok,
    json: () => Promise.resolve(body),
  });
}

beforeEach(() => {
  vi.unstubAllGlobals();
});

describe("checkOreillyAvailability", () => {
  it("returns found=true via ISBN search when book exists", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetch(true, {
        total: 1,
        results: [
          {
            title: "JavaScript: The Good Parts",
            web_url: "/library/view/javascript-the-good/9780596517748/",
          },
        ],
      }),
    );
    const result = await checkOreillyAvailability("9780596517748", "JavaScript: The Good Parts");
    expect(result.found).toBe(true);
    expect(result.url).toBe(
      "https://learning.oreilly.com/library/view/javascript-the-good/9780596517748/",
    );
  });

  it("falls back to title search when ISBN returns no results", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        // First call (ISBN) returns nothing
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ total: 0, results: [] }),
        })
        // Second call (title) returns the book
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              total: 1,
              results: [
                {
                  title: "Clean Agile: Back to Basics",
                  web_url: "/library/view/clean-agile-back/9780135782002/",
                },
              ],
            }),
        }),
    );
    const result = await checkOreillyAvailability("9780135781869", "Clean Agile: Back to Basics");
    expect(result.found).toBe(true);
    expect(result.url).toBe(
      "https://learning.oreilly.com/library/view/clean-agile-back/9780135782002/",
    );
  });

  it("falls back to title search when isbn is null", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetch(true, {
        total: 1,
        results: [
          {
            title: "Clean Agile: Back to Basics",
            web_url: "/library/view/clean-agile-back/9780135782002/",
          },
        ],
      }),
    );
    const result = await checkOreillyAvailability(null, "Clean Agile: Back to Basics");
    expect(result.found).toBe(true);
  });

  it("returns NOT_FOUND when title result does not match query title", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ total: 0, results: [] }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              total: 1,
              results: [{ title: "An Unrelated Book", web_url: "/library/view/other/123/" }],
            }),
        }),
    );
    const result = await checkOreillyAvailability("9780000000000", "Clean Agile: Back to Basics");
    expect(result).toEqual({ found: false, url: null });
  });

  it("returns NOT_FOUND when total is 0 for both searches", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ total: 0, results: [] }),
      }),
    );
    const result = await checkOreillyAvailability("9780000000000", "Nonexistent Book Title");
    expect(result).toEqual({ found: false, url: null });
  });

  it("returns NOT_FOUND when result is missing web_url", async () => {
    vi.stubGlobal(
      "fetch",
      makeFetch(true, {
        total: 1,
        results: [{ title: "JavaScript: The Good Parts" }],
      }),
    );
    const result = await checkOreillyAvailability("9780596517748", "JavaScript: The Good Parts");
    expect(result).toEqual({ found: false, url: null });
  });

  it("returns NOT_FOUND on HTTP error", async () => {
    vi.stubGlobal("fetch", makeFetch(false, {}));
    const result = await checkOreillyAvailability("9780596517748", "JavaScript: The Good Parts");
    expect(result).toEqual({ found: false, url: null });
  });

  it("returns NOT_FOUND when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network failure")));
    const result = await checkOreillyAvailability("9780596517748", "JavaScript: The Good Parts");
    expect(result).toEqual({ found: false, url: null });
  });
});
