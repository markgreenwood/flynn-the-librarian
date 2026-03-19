import { parse } from "csv-parse/sync";
import type { Status } from "~/types";

export interface GoodreadsRow {
  title: string;
  author: string;
  coverUrl: string | null;
  isbn: string | null;
  status: Status;
  completionDate: string | null;
  tags: string[];
}

export interface ParseResult {
  rows: GoodreadsRow[];
}

function stripIsbn(raw: string | undefined): string | null {
  if (!raw) return null;
  // Goodreads wraps ISBNs in Excel formula syntax: ="9780441013593"
  const stripped = raw.replace(/^="?/, "").replace(/"?$/, "").trim();
  return stripped || null;
}

function buildCoverUrl(isbn: string | null): string | null {
  if (!isbn) return null;
  return `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;
}

function reformatAuthor(raw: string): string {
  const commaIndex = raw.indexOf(", ");
  if (commaIndex === -1) return raw;
  const lastName = raw.slice(0, commaIndex);
  const firstName = raw.slice(commaIndex + 2);
  return `${firstName} ${lastName}`;
}

function mapShelfToStatus(shelf: string): Status {
  if (shelf === "read") return "completed";
  if (shelf === "currently-reading") return "reading";
  return "to_read";
}

function normaliseDate(raw: string): string | null {
  if (!raw || !raw.trim()) return null;
  return raw.trim().replace(/\//g, "-");
}

function extractCustomTags(bookshelves: string): string[] {
  const excluded = new Set(["read", "currently-reading", "to-read"]);
  return bookshelves
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && !excluded.has(s));
}

export function parseGoodreadsCSV(csvText: string): ParseResult {
  const records = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
  }) as Record<string, string>[];

  const rows: GoodreadsRow[] = records
    .filter((r) => r["Title"] && r["Author"])
    .map((r) => {
      const isbn13 = stripIsbn(r["ISBN13"]);
      const isbn10 = stripIsbn(r["ISBN"]);
      const isbn = isbn13 ?? isbn10;

      return {
        title: r["Title"].trim(),
        author: reformatAuthor(r["Author"].trim()),
        coverUrl: buildCoverUrl(isbn),
        isbn,
        status: mapShelfToStatus(r["Exclusive Shelf"] ?? ""),
        completionDate: normaliseDate(r["Date Read"] ?? ""),
        tags: extractCustomTags(r["Bookshelves"] ?? ""),
      };
    });

  return { rows };
}

// Export private helpers for unit testing
export {
  stripIsbn,
  buildCoverUrl,
  reformatAuthor,
  mapShelfToStatus,
  normaliseDate,
  extractCustomTags,
};
