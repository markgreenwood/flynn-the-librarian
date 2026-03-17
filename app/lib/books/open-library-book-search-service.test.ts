import { describe, it, expect, vi, afterEach } from "vitest";
import { OpenLibraryBookSearchService } from "./open-library-book-search-service";

const OPEN_LIBRARY_SEARCH_URL = "https://openlibrary.org/search.json";

function mockFetch(response: unknown, ok = true) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    json: () => Promise.resolve(response),
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const makeApiDoc = (overrides = {}) => ({
  title: "Dune",
  author_name: ["Frank Herbert"],
  cover_i: 12345,
  first_sentence: ["In the beginning..."],
  ...overrides,
});

describe("OpenLibraryBookSearchService", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls the Open Library search API with the encoded query", async () => {
    const fetchMock = mockFetch({ docs: [] });
    const service = new OpenLibraryBookSearchService();
    await service.search("dune herbert");
    expect(fetchMock).toHaveBeenCalledOnce();
    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain(OPEN_LIBRARY_SEARCH_URL);
    expect(calledUrl).toContain("dune+herbert");
  });

  it("requests a limit of 10 results", async () => {
    const fetchMock = mockFetch({ docs: [] });
    const service = new OpenLibraryBookSearchService();
    await service.search("dune");
    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain("limit=10");
  });

  it("maps title and first author from a doc", async () => {
    mockFetch({ docs: [makeApiDoc()] });
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results[0].title).toBe("Dune");
    expect(results[0].author).toBe("Frank Herbert");
  });

  it("builds a cover URL when cover_i is present", async () => {
    mockFetch({ docs: [makeApiDoc({ cover_i: 99 })] });
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results[0].coverUrl).toBe("https://covers.openlibrary.org/b/id/99-M.jpg");
  });

  it("sets coverUrl to null when cover_i is absent", async () => {
    mockFetch({ docs: [makeApiDoc({ cover_i: undefined })] });
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results[0].coverUrl).toBeNull();
  });

  it("maps first_sentence as description when present", async () => {
    mockFetch({ docs: [makeApiDoc({ first_sentence: ["A beginning sentence."] })] });
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results[0].description).toBe("A beginning sentence.");
  });

  it("sets description to null when first_sentence is absent", async () => {
    mockFetch({ docs: [makeApiDoc({ first_sentence: undefined })] });
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results[0].description).toBeNull();
  });

  it("falls back to empty string author when author_name is absent", async () => {
    mockFetch({ docs: [makeApiDoc({ author_name: undefined })] });
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results[0].author).toBe("");
  });

  it("returns an empty array when docs is missing", async () => {
    mockFetch({});
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results).toEqual([]);
  });

  it("returns an empty array when fetch fails", async () => {
    mockFetch({}, false);
    const service = new OpenLibraryBookSearchService();
    const results = await service.search("dune");
    expect(results).toEqual([]);
  });
});
