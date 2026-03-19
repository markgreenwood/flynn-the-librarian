export interface BranchAvailability {
  name: string;
  copiesAvailable: number;
  copiesTotal: number;
}

export interface CatalogResult {
  found: boolean;
  copiesAvailable: number;
  copiesTotal: number;
  holdsCount: number | null;
  branches: BranchAvailability[];
  url: string | null;
}

const NOT_FOUND: CatalogResult = {
  found: false,
  copiesAvailable: 0,
  copiesTotal: 0,
  holdsCount: null,
  branches: [],
  url: null,
};

interface SearchResponse {
  catalogSearch?: {
    results?: Array<{ representative?: string }>;
  };
  entities?: {
    bibs?: Record<
      string,
      {
        availability?: {
          availableCopies?: number;
          totalCopies?: number;
        };
      }
    >;
  };
}

interface BibItem {
  branchName?: string;
  availability?: {
    statusType?: string;
  };
}

interface BranchAvailabilityResponse {
  entities?: {
    bibItems?: Record<string, BibItem>;
  };
}

export async function checkBibliocommonsAvailability(
  subdomain: string,
  isbn: string,
): Promise<CatalogResult> {
  try {
    // Step 1: ISBN search via gateway API
    const searchUrl =
      `https://gateway.bibliocommons.com/v2/libraries/${subdomain}/bibs/search` +
      `?query=isbn%3A${encodeURIComponent(isbn)}&searchType=bl&pagination_page=1&pagination_count=1&locale=en-US`;

    const searchResp = await fetch(searchUrl, { headers: { Accept: "application/json" } });
    if (!searchResp.ok) return NOT_FOUND;

    const searchData: SearchResponse = await searchResp.json();

    const bibId = searchData.catalogSearch?.results?.[0]?.representative;
    if (!bibId) return NOT_FOUND;

    const bibAvail = searchData.entities?.bibs?.[bibId]?.availability;
    const copiesAvailable = bibAvail?.availableCopies ?? 0;
    const copiesTotal = bibAvail?.totalCopies ?? 0;

    // Step 2: Per-item branch availability
    const branchUrl =
      `https://gateway.bibliocommons.com/v2/libraries/${subdomain}/bibs` +
      `/${encodeURIComponent(bibId)}/availability`;

    const branchResp = await fetch(branchUrl, { headers: { Accept: "application/json" } });

    let branches: BranchAvailability[] = [];

    if (branchResp.ok) {
      const branchData: BranchAvailabilityResponse = await branchResp.json();
      const bibItems = branchData.entities?.bibItems ?? {};

      // Group items by branch name, counting available and total copies
      const branchMap = new Map<string, { available: number; total: number }>();
      for (const item of Object.values(bibItems)) {
        const name = item.branchName ?? "Unknown branch";
        const isAvailable = item.availability?.statusType === "AVAILABLE";
        const existing = branchMap.get(name) ?? { available: 0, total: 0 };
        branchMap.set(name, {
          available: existing.available + (isAvailable ? 1 : 0),
          total: existing.total + 1,
        });
      }

      branches = Array.from(branchMap.entries())
        .map(([name, counts]) => ({
          name,
          copiesAvailable: counts.available,
          copiesTotal: counts.total,
        }))
        .sort((a, b) => b.copiesAvailable - a.copiesAvailable);
    }

    return {
      found: true,
      copiesAvailable,
      copiesTotal,
      holdsCount: null, // not exposed by BiblioCommons gateway API
      branches,
      url: `https://${subdomain}.bibliocommons.com/item/show/${bibId}`,
    };
  } catch {
    return NOT_FOUND;
  }
}
