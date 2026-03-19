export interface LibbyResult {
  found: boolean;
  available: boolean;
  copiesOwned: number;
  copiesAvailable: number;
  waitlistWeeks: number | null;
  url: string | null;
}

interface OverDriveMediaItem {
  title?: string;
  isAvailable?: boolean;
  ownedCopies?: number;
  availableCopies?: number;
  estimatedWaitDays?: number;
  reserveId?: string;
  formats?: { id: string }[];
}

interface OverDriveMediaResponse {
  items?: OverDriveMediaItem[];
}

const NOT_FOUND: LibbyResult = {
  found: false,
  available: false,
  copiesOwned: 0,
  copiesAvailable: 0,
  waitlistWeeks: null,
  url: null,
};

export async function checkLibbyAvailability(
  collectionToken: string,
  isbn: string | null,
  title: string,
): Promise<LibbyResult> {
  try {
    // Search by ISBN first (more precise), fall back to title
    const searchTerm = isbn ?? title;
    const param = isbn ? "isbn" : "title";
    const url = `https://thunder.api.overdrive.com/v2/libraries/${encodeURIComponent(collectionToken)}/media?${param}=${encodeURIComponent(searchTerm)}&limit=10&mediaType=ebook`;

    const resp = await fetch(url);
    if (resp.status === 401 || resp.status === 403) return NOT_FOUND;
    if (!resp.ok) return NOT_FOUND;

    const data: OverDriveMediaResponse = await resp.json();
    const items = data.items ?? [];
    if (items.length === 0) return NOT_FOUND;

    // Prefer exact title match; fall back to first result
    const normalised = title.toLowerCase().trim();
    const match = items.find((item) => item.title?.toLowerCase().trim() === normalised) ?? items[0];

    const waitDays = match.estimatedWaitDays ?? null;

    return {
      found: true,
      available: match.isAvailable ?? false,
      copiesOwned: match.ownedCopies ?? 0,
      copiesAvailable: match.availableCopies ?? 0,
      waitlistWeeks: waitDays != null ? Math.ceil(waitDays / 7) : null,
      url: match.reserveId
        ? `https://libbyapp.com/library/${collectionToken}/details/${match.reserveId}`
        : null,
    };
  } catch {
    return NOT_FOUND;
  }
}
