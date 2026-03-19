import type { BookSearchResult, BookSearchService } from "./book-search-service";

interface OpenLibraryDoc {
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_sentence?: string[];
  isbn?: string[];
}

interface OpenLibraryResponse {
  docs?: OpenLibraryDoc[];
}

export class OpenLibraryBookSearchService implements BookSearchService {
  async search(query: string): Promise<BookSearchResult[]> {
    const encoded = query.trim().replace(/\s+/g, "+");
    const url = `https://openlibrary.org/search.json?q=${encoded}&limit=10&fields=key,title,author_name,cover_i,first_sentence,isbn`;

    try {
      const response = await fetch(url);
      if (!response.ok) return [];
      const data: OpenLibraryResponse = await response.json();
      return (data.docs ?? []).map((doc) => {
        const isbn13 = doc.isbn?.find((i) => i.length === 13);
        const isbn10 = doc.isbn?.find((i) => i.length === 10);
        return {
          title: doc.title,
          author: doc.author_name?.[0] ?? "",
          coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : null,
          description: doc.first_sentence?.[0] ?? null,
          isbn: isbn13 ?? isbn10,
        };
      });
    } catch {
      return [];
    }
  }
}
