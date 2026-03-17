export interface BookSearchResult {
  title: string;
  author: string;
  coverUrl: string | null;
  description: string | null;
  isbn?: string;
}

export interface BookSearchService {
  search(query: string): Promise<BookSearchResult[]>;
}
