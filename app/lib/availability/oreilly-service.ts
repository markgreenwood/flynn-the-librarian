export interface OreillyResult {
  found: boolean;
  url: string | null;
}

interface OreillySearchResult {
  title?: string;
  web_url?: string;
}

interface OreillySearchResponse {
  total?: number;
  results?: OreillySearchResult[];
}

const NOT_FOUND: OreillyResult = { found: false, url: null };

function normTitle(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function searchOreilly(query: string): Promise<OreillySearchResult | null> {
  const url = `https://learning.oreilly.com/api/v2/search/?query=${encodeURIComponent(query)}&formats=book&limit=1`;
  const resp = await fetch(url);
  if (!resp.ok) return null;
  const data: OreillySearchResponse = await resp.json();
  if (!data.total || data.total === 0) return null;
  return data.results?.[0] ?? null;
}

export async function checkOreillyAvailability(
  isbn: string | null,
  title: string,
): Promise<OreillyResult> {
  try {
    // Try ISBN first (exact match); fall back to title search
    let item: OreillySearchResult | null = null;

    if (isbn) {
      item = await searchOreilly(isbn);
    }

    if (!item) {
      item = await searchOreilly(title);
      if (!item?.web_url) return NOT_FOUND;

      // Guard against false positives: require the result title to overlap with our query
      const queryNorm = normTitle(title);
      const resultNorm = normTitle(item.title ?? "");
      if (!resultNorm.includes(queryNorm) && !queryNorm.includes(resultNorm)) return NOT_FOUND;
    }

    if (!item?.web_url) return NOT_FOUND;

    return {
      found: true,
      url: `https://learning.oreilly.com${item.web_url}`,
    };
  } catch {
    return NOT_FOUND;
  }
}
