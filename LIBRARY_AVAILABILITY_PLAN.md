# Plan: Library Availability Checking

## Context

When adding a book to Flynn, the user wants to know whether it's borrowable — either as a Kindle ebook via Libby/OverDrive, or as a physical copy held by their local library. This surfaces inline on each book card via an on-demand "Check availability" button, avoiding page-load cost (checking all books at once would be slow and expensive).

**User decisions:**

- Inline results (not just link-out buttons)
- Both Libby/OverDrive (Kindle ebook) AND physical library holdings
- Add ISBN to the schema — more reliable matching than title+author alone
- Settings page to configure library (search by name, stored once)
- Physical = WorldCat holdings ("does your library own it?" — not real-time shelf status)
- Add `ownedOnKindle` boolean field — manually toggled per book, shown as a badge on the card

**External APIs used:**

- **OverDrive Thunder API** (unofficial, no auth required for catalog queries) — `https://thunder.api.overdrive.com/v2/`
- **WorldCat SRU API** (free WSKey from OCLC developer portal) — `https://www.worldcat.org/webservices/catalog/search/worldcat/sru`

---

## New Files

| File                                        | Purpose                                                    |
| ------------------------------------------- | ---------------------------------------------------------- |
| `app/routes/settings.tsx`                   | Settings page: library search + WorldCat key + zip code    |
| `app/routes/api.library-search.ts`          | Server-side proxy for OverDrive library name search        |
| `app/routes/api.availability.ts`            | Loader: fetches Libby + WorldCat availability for one item |
| `app/lib/availability/overdrive-service.ts` | OverDrive Thunder API client                               |
| `app/lib/availability/worldcat-service.ts`  | WorldCat SRU API client                                    |
| `app/components/AvailabilityChecker.tsx`    | Per-book inline availability UI                            |

## Modified Files

| File                                                | Change                                                       |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `prisma/schema.prisma`                              | Add `isbn String?` to Item; add `AppSetting` model           |
| `app/routes.ts`                                     | Register 3 new routes                                        |
| `app/types.ts`                                      | Add `isbn?: string` and `ownedOnKindle: boolean` to ListItem |
| `app/lib/books/open-library-book-search-service.ts` | Request + return ISBN fields                                 |
| `app/routes/home.tsx`                               | Save isbn on item create                                     |
| `app/lib/goodreads/goodreads-csv-parser.ts`         | Add `isbn` to GoodreadsRow                                   |
| `app/routes/api.goodreads-import.ts`                | Save isbn when creating items                                |
| `app/routes/items.$id.ts`                           | Add `toggle-kindle` intent handler                           |
| `app/components/BookListItem.tsx`                   | Render Kindle toggle + `<AvailabilityChecker>` (toggle done) |
| `app/components/AddBookForm.tsx`                    | Add hidden `<input name="isbn">` populated from prefill      |

---

## Phasing

| Phase | Scope                                          | Commit message                                      | Status      |
| ----- | ---------------------------------------------- | --------------------------------------------------- | ----------- |
| A     | Schema migration + ISBN + ownedOnKindle toggle | `Feature: ISBN field and Owned on Kindle toggle`    | Not started |
| B     | Settings page + library search proxy           | `Feature: Settings page with library configuration` | Not started |
| C     | Availability services + AvailabilityChecker UI | `Feature: Inline library availability checking`     | Not started |

---

## Step-by-Step Implementation

### Phase A — Schema + ISBN + Owned on Kindle

#### Step A1 — Schema migration

Added to `prisma/schema.prisma`:

```prisma
model Item {
  // ... existing fields ...
  isbn           String?        // ISBN-13 preferred, ISBN-10 fallback
  ownedOnKindle  Boolean        @default(false)
}

model AppSetting {
  key       String   @id
  value     String
  updatedAt DateTime @updatedAt
}
```

Migration: `20260318213539_add_isbn_owned_on_kindle_and_app_settings`

#### Step A2 — Populate ISBN from Open Library search

- Added `isbn?: string[]` to `OpenLibraryDoc` interface
- Added `isbn` to the fields query param
- Maps ISBN13 first, fallback ISBN10, fallback undefined
- `AddBookForm` accepts `isbn` in prefill and renders a hidden input
- `home.tsx` action reads `isbn` from formData and passes to `prisma.item.create`

#### Step A3 — Populate ISBN from Goodreads import

- Added `isbn: string | null` to `GoodreadsRow` interface
- Parser sets `isbn: isbn13 ?? isbn10 ?? null` (already computed for coverUrl)
- `api.goodreads-import.ts` passes `isbn: row.isbn` to `tx.item.create`

#### Step A4 — Owned on Kindle toggle

- `ListItem` type extended with `ownedOnKindle: boolean` and `isbn?: string | null`
- `items.$id.ts` handles `intent: "toggle-kindle"` — uses submitted `ownedOnKindle` value directly (no extra DB read)
- `BookListItem.tsx` shows a tablet icon + "Kindle" label with optimistic UI
  - Active state: blue + checkmark ✓; inactive: light gray
  - Optimistic value stored in formData directly (avoids flash caused by negating stale prop)

---

### Phase B — Settings Page

#### Step B1 — Settings page

**`app/routes/settings.tsx`** — loader + action + component.

Loader: reads all AppSettings from DB, returns as object.

Action (intent-based):

- `intent: "save-library"` — upserts `libby.collectionToken` and `libby.libraryName`
- `intent: "save-worldcat"` — upserts `worldcat.wskey` and `user.zipCode`

Component renders two sections:

1. **Libby library** — text input to search library by name → calls `/api/library-search?q=` → shows dropdown of results → selecting one submits the form with its collectionToken
2. **WorldCat** — text inputs for WSKey and zip code, with a link to the OCLC API explorer for key registration

Add a "Settings" link to the toolbar in `home.tsx` (or a nav link in `root.tsx`).

#### Step B2 — `app/routes/api.library-search.ts`

Loader-only route. Proxies to OverDrive library search:

```ts
const resp = await fetch(
  `https://thunder.api.overdrive.com/v2/libraries?q=${encodeURIComponent(q)}&limit=10`,
);
const data = await resp.json();
return { libraries: data.items ?? [] };
// Each item: { name: string, collectionToken: string }
```

---

### Phase C — Availability Services + UI

#### Step C1 — `app/lib/availability/overdrive-service.ts`

```ts
export interface LibbyResult {
  found: boolean;
  available: boolean;
  copiesOwned: number;
  copiesAvailable: number;
  waitlistWeeks: number | null;
  url: string | null;
}

export async function checkLibbyAvailability(
  collectionToken: string,
  isbn: string | null,
  title: string,
): Promise<LibbyResult>;
```

Implementation:

1. Search by ISBN (preferred) or title:
   `GET https://thunder.api.overdrive.com/v2/media?q={isbn ?? title}&libraryKey={collectionToken}&limit=3&format=ebook-kindle`
2. Find best-matching result (exact title match preferred)
3. Map availability fields from the response

If auth is required (HTTP 401), fall back gracefully to `{ found: false }`.

#### Step C2 — `app/lib/availability/worldcat-service.ts`

```ts
export interface WorldcatResult {
  found: boolean;
  totalHoldings: number | null;
  url: string;
}

export async function checkWorldcatHoldings(wskey: string, isbn: string): Promise<WorldcatResult>;
```

Implementation:

- SRU query: `GET https://www.worldcat.org/webservices/catalog/search/worldcat/sru?wskey={wskey}&q=srw.bn+%3D+{isbn}&maximumRecords=1`
- Parse XML response: extract `numberOfRecords` from `srw:searchRetrieveResponse`
- Return `{ found: numberOfRecords > 0, totalHoldings: numberOfRecords, url: "https://worldcat.org/isbn/{isbn}" }`
- On error/missing wskey: return `{ found: false, totalHoldings: null, url: "https://worldcat.org/isbn/{isbn}" }`

#### Step C3 — `app/routes/api.availability.ts`

Loader-only route. Reads `itemId` from query params, fetches item + settings from DB, calls both services in parallel, returns combined results.

- If `collectionToken` not configured: libby result is `null`
- If `wskey` not configured or no ISBN: worldcat result is `null` (or link-only)

#### Step C4 — `app/components/AvailabilityChecker.tsx`

Self-contained. Uses `useFetcher` to call `/api/availability?itemId={id}` on demand.

States: idle → loading → result shown

Shows two rows when data arrives:

- 📱 Libby: Available / Waitlist (~N wks) / Not in collection / Not configured
- 📚 Physical: Library holds this book (X total) / Not found / Not configured

Each result links to OverDrive page or WorldCat page. If neither service is configured, shows a "Configure in Settings →" link.

Add to `BookListItem.tsx` below the author line:

```tsx
<AvailabilityChecker itemId={item.id} />
```

#### Step C5 — Register routes in `app/routes.ts`

```ts
route("/settings", "routes/settings.tsx"),
route("/api/library-search", "routes/api.library-search.ts"),
route("/api/availability", "routes/api.availability.ts"),
```

---

## AppSetting Keys

| Key                     | Value                                                     |
| ----------------------- | --------------------------------------------------------- |
| `libby.collectionToken` | OverDrive library collection token                        |
| `libby.libraryName`     | Display name of the selected library                      |
| `worldcat.wskey`        | OCLC WorldCat SRU API key                                 |
| `user.zipCode`          | User's zip code (for WorldCat context, shown in the link) |

---

## External API Notes

**OverDrive Thunder API** — unofficial, no API key required for catalog reads. If HTTPS to `thunder.api.overdrive.com/v2/` starts returning 401 or 403, the feature degrades gracefully to "not configured."

**WorldCat SRU** — free WSKey obtainable from the OCLC developer portal. The legacy SRU endpoint (`worldcat.org/webservices/catalog/search/worldcat/sru`) still accepts WSKeys. If OCLC deprecates this, the fallback is a link-out to `worldcat.org/isbn/{isbn}`.

---

## Verification

Run `npm run lint && npm run format:check && npm run typecheck && npm run test:run` after each phase before committing.

**Phase A:**

- Migration applies cleanly
- Book search results include an isbn field when Open Library returns one
- Goodreads import stores isbn on imported items
- Kindle toggle button appears on each book card; clicking it toggles (blue + ✓) and persists

**Phase B:**

- `/settings` page renders with library search input and WorldCat key field
- Searching a library name shows OverDrive results; selecting one saves the collection token
- AppSetting rows visible in Prisma Studio after save

**Phase C:**

- "Check availability" button appears on each card
- Clicking it shows Libby + WorldCat results inline (requires Phase B settings configured)
- Book with no ISBN: availability degrades gracefully, no crash
- No settings configured: shows "Configure in Settings →" link
