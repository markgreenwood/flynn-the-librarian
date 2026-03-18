import { describe, it, expect } from "vitest";
import {
  stripIsbn,
  buildCoverUrl,
  reformatAuthor,
  mapShelfToStatus,
  normaliseDate,
  extractCustomTags,
  parseGoodreadsCSV,
} from "./goodreads-csv-parser";

describe("stripIsbn", () => {
  it('strips =".." wrapper', () => {
    expect(stripIsbn('="9780441013593"')).toBe("9780441013593");
  });

  it("returns null for empty formula", () => {
    expect(stripIsbn('=""')).toBeNull();
  });

  it("returns null for undefined", () => {
    expect(stripIsbn(undefined)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(stripIsbn("")).toBeNull();
  });
});

describe("buildCoverUrl", () => {
  it("builds Open Library URL from ISBN", () => {
    expect(buildCoverUrl("9780441013593")).toBe(
      "https://covers.openlibrary.org/b/isbn/9780441013593-M.jpg",
    );
  });

  it("returns null when isbn is null", () => {
    expect(buildCoverUrl(null)).toBeNull();
  });
});

describe("reformatAuthor", () => {
  it('reformats "Last, First" to "First Last"', () => {
    expect(reformatAuthor("Herbert, Frank")).toBe("Frank Herbert");
  });

  it("returns single-name authors unchanged", () => {
    expect(reformatAuthor("Voltaire")).toBe("Voltaire");
  });

  it("handles accented names correctly", () => {
    expect(reformatAuthor("García Márquez, Gabriel")).toBe("Gabriel García Márquez");
  });

  it("handles only first comma as separator", () => {
    expect(reformatAuthor("O'Brien, Tim")).toBe("Tim O'Brien");
  });
});

describe("mapShelfToStatus", () => {
  it('maps "read" to "completed"', () => {
    expect(mapShelfToStatus("read")).toBe("completed");
  });

  it('maps "currently-reading" to "reading"', () => {
    expect(mapShelfToStatus("currently-reading")).toBe("reading");
  });

  it('maps "to-read" to "to_read"', () => {
    expect(mapShelfToStatus("to-read")).toBe("to_read");
  });

  it('defaults unknown values to "to_read"', () => {
    expect(mapShelfToStatus("abandoned")).toBe("to_read");
    expect(mapShelfToStatus("")).toBe("to_read");
  });
});

describe("normaliseDate", () => {
  it("converts slash-separated date to dash-separated", () => {
    expect(normaliseDate("2023/05/14")).toBe("2023-05-14");
  });

  it("returns null for empty string", () => {
    expect(normaliseDate("")).toBeNull();
  });

  it("returns null for whitespace-only string", () => {
    expect(normaliseDate("  ")).toBeNull();
  });
});

describe("extractCustomTags", () => {
  it("filters out the three Goodreads exclusive shelf names", () => {
    expect(extractCustomTags("read, sci-fi, favourites")).toEqual(["sci-fi", "favourites"]);
  });

  it("filters currently-reading", () => {
    expect(extractCustomTags("currently-reading, fantasy")).toEqual(["fantasy"]);
  });

  it("filters to-read", () => {
    expect(extractCustomTags("to-read, classics")).toEqual(["classics"]);
  });

  it("trims whitespace from each entry", () => {
    expect(extractCustomTags("  sci-fi ,  fantasy  ")).toEqual(["sci-fi", "fantasy"]);
  });

  it("drops empty entries", () => {
    expect(extractCustomTags("sci-fi,,fantasy")).toEqual(["sci-fi", "fantasy"]);
  });

  it("returns empty array for only known shelves", () => {
    expect(extractCustomTags("read, to-read")).toEqual([]);
  });
});

const SAMPLE_CSV = `Book Id,Title,Author,Author l-f,Additional Authors,ISBN,ISBN13,My Rating,Average Rating,Publisher,Binding,Number of Pages,Year Published,Original Publication Year,Date Read,Date Added,Bookshelves,Bookshelves with positions,Exclusive Shelf,My Review,Spoiler,Private Notes,Read Count,Owned Copies
1,Dune,Frank Herbert,"Herbert, Frank",,="0441013597",="9780441013594",5,4.25,Ace,Mass Market Paperback,412,2019,1965,2023/05/14,2023/01/01,"read, sci-fi",read (#1),read,,,,1,0
2,The Hobbit,J.R.R. Tolkien,"Tolkien, J.R.R.",,="",="",0,4.28,Houghton Mifflin,Paperback,310,1997,1937,,2024/01/01,to-read,to-read (#1),to-read,,,,0,0`;

describe("parseGoodreadsCSV integration", () => {
  it("parses both rows and returns correct count", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows).toHaveLength(2);
  });

  it("maps status from Exclusive Shelf", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows[0].status).toBe("completed");
    expect(rows[1].status).toBe("to_read");
  });

  it("reformats author name", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows[0].author).toBe("Frank Herbert");
  });

  it("strips ISBN from ='' wrapper and builds cover URL", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows[0].coverUrl).toBe("https://covers.openlibrary.org/b/isbn/9780441013594-M.jpg");
  });

  it("returns null coverUrl when ISBN is absent", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows[1].coverUrl).toBeNull();
  });

  it("normalises completion date", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows[0].completionDate).toBe("2023-05-14");
    expect(rows[1].completionDate).toBeNull();
  });

  it("extracts custom tags, filtering known shelf names", () => {
    const { rows } = parseGoodreadsCSV(SAMPLE_CSV);
    expect(rows[0].tags).toEqual(["sci-fi"]);
    expect(rows[1].tags).toEqual([]);
  });
});
