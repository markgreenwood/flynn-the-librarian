# Flynn the Librarian — Implementation Plan

## Context

Flynn the Librarian is a personal reading list manager (see `docs/PRD.md`). This plan covers the full v1 implementation starting from the React Router 7 starter scaffold. The app uses SSR via React Router 7 loaders and actions. Data is stored in SQLite via **Prisma ORM**, which provides a clean migration path to PostgreSQL later by changing a single provider setting. Book search uses the Open Library API behind a service abstraction to allow future substitution with Google Books.

**Key architectural decisions:**

- **Prisma ORM** manages the schema, migrations, and type-safe database access — no hand-written repository interfaces needed; Prisma Client _is_ the abstraction layer
- `app/lib/db/prisma.server.ts` — singleton `PrismaClient` instance (required to avoid connection exhaustion during dev HMR)
- Route loaders and actions use `PrismaClient` directly
- Book search service: `app/lib/books/` contains interface + Open Library implementation (this abstraction earns its keep — the external API is the swappable part)
- All data mutations go through RR7 `action` functions; all reads through `loader` functions
- TailwindCSS v4 for styling (already configured)

**Switching to PostgreSQL later:**
Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`, update `DATABASE_URL`, and run `prisma migrate deploy`. Minor query differences are unlikely to affect a CRUD app of this scope.

**Definition of done for each phase:**
All tests pass (`npm run test:run`), Prettier clean (`npm run format:check`), ESLint clean (`npm run lint`), TypeScript clean (`npm run typecheck`), build succeeds (`npm run build`). Commit and await approval.

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Item {
  id             String         @id @default(cuid())
  title          String
  author         String
  coverUrl       String?
  description    String?
  status         String         @default("to_read")   // 'to_read' | 'reading' | 'completed'
  priority       String         @default("medium")    // 'high' | 'medium' | 'low'
  completionDate String?
  globalPosition Int            @default(0)
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
  tags           ItemTag[]
  tagOrders      TagItemOrder[]
}

model Tag {
  id         String         @id @default(cuid())
  name       String         @unique
  createdAt  DateTime       @default(now())
  items      ItemTag[]
  itemOrders TagItemOrder[]
}

model ItemTag {
  itemId String
  tagId  String
  item   Item   @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag    Tag    @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([itemId, tagId])
}

model TagItemOrder {
  tagId    String
  itemId   String
  position Int    @default(0)
  tag      Tag    @relation(fields: [tagId], references: [id], onDelete: Cascade)
  item     Item   @relation(fields: [itemId], references: [id], onDelete: Cascade)

  @@id([tagId, itemId])
}
```

> **Note on enums:** Prisma maps enum types to strings in SQLite. We use plain string fields with documented value sets rather than Prisma enums to keep the SQLite→PostgreSQL migration frictionless (no enum creation DDL needed).

---

## Book Search Service Interface

**`app/lib/books/book-search-service.ts`:**

```ts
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
```

---

## Phases

### Phase 1 — Data Layer Foundation

**Observable behavior:** No UI change. Prisma schema and initial migration are in place. The database initializes on first server start. A smoke-test suite verifies basic CRUD through `PrismaClient`.

**Steps:**

1. Install Prisma: `npm install prisma @prisma/client` + `npx prisma init --datasource-provider sqlite`
2. Write `prisma/schema.prisma` with the models above
3. Run `npx prisma migrate dev --name init` to generate migration and client
4. Create `app/lib/db/prisma.server.ts` singleton
5. Write integration tests using a separate test SQLite file (`DATABASE_URL="file:./prisma/test.db"`)

**Files to create:**

- `prisma/schema.prisma`
- `app/lib/db/prisma.server.ts` — singleton `PrismaClient`
- `app/lib/db/prisma.server.test.ts` — CRUD smoke tests (Item create/read/update/delete, Tag create/assign/remove)

**Add to `.env`:**

```
DATABASE_URL="file:./prisma/dev.db"
```

**Add to `package.json` scripts:**

```json
"db:migrate": "prisma migrate dev",
"db:generate": "prisma generate",
"db:studio": "prisma studio"
```

**Install:** `prisma` (dev) + `@prisma/client` (prod)

---

### Phase 2 — App Shell & Empty Reading List

**Observable behavior:** Navigating to `/` shows the app layout (header with app name) and an empty reading list with a friendly empty-state message. The page title is "Flynn the Librarian".

**TDD approach:**

1. Write render test for `ReadingList` component: empty state message visible when items=[]
2. Write render test for app layout: header contains app name
3. Implement layout, home route loader (fetches items via `prisma.item.findMany()`), and `ReadingList` component

**Files to create/modify:**

- `app/components/Layout.tsx` — header + main content slot
- `app/components/ReadingList.tsx` — list + empty state
- `app/components/ReadingList.test.tsx`
- `app/routes/home.tsx` — add `loader` using `prisma.item.findMany()`
- `app/root.tsx` — wrap Outlet in Layout
- Delete `app/welcome/` directory

---

### Phase 3 — Add Book Manually

**Observable behavior:** A button opens an "Add Book" form. Submitting the form (with title and author required) adds the book to the reading list with status "To Read". The form closes and the new item appears in the list.

**TDD approach:**

1. Write test for `AddBookForm` component: renders fields, submit calls action, validation errors shown
2. Write test for `BookListItem` component: renders title, author, status, priority
3. Implement form component and RR7 action using `prisma.item.create()`

**Files to create/modify:**

- `app/components/AddBookForm.tsx`
- `app/components/AddBookForm.test.tsx`
- `app/components/BookListItem.tsx` — renders a single item row (title, author, status, tags, priority)
- `app/components/BookListItem.test.tsx`
- `app/routes/home.tsx` — add `action` for item creation

---

### Phase 4 — Book Search & Discovery

**Observable behavior:** A search input lets the user search for books by title, author, or ISBN. Results (up to 10) appear with cover image, title, author, and a short description. Clicking a result adds it to the reading list with all fields pre-filled.

**TDD approach:**

1. Write tests for `BookSearchResults` component: renders result cards, clicking a result fires callback
2. Write unit tests for `OpenLibraryBookSearchService`: mock `fetch`, verify query construction and result mapping
3. Implement service and UI

**Files to create:**

- `app/lib/books/book-search-service.ts` — interface + types
- `app/lib/books/open-library-book-search-service.ts` — Open Library implementation
- `app/lib/books/open-library-book-search-service.test.ts`
- `app/components/BookSearch.tsx` — search input + results panel
- `app/components/BookSearch.test.tsx`
- `app/components/BookSearchResults.tsx`
- `app/components/BookSearchResults.test.tsx`
- `app/routes/api.book-search.ts` — RR7 resource route that calls the search service

---

### Phase 5 — Status Management

**Observable behavior:** Each list item has a status selector (To Read / Reading / Completed). Changing status updates immediately. When set to Completed, today's date is auto-filled as the completion date. The completion date is displayed and can be edited via a date input.

**TDD approach:**

1. Write test for `StatusSelector` component: renders current status, change fires action
2. Write test for `CompletionDate` component: shown only when status=completed, value editable
3. Write test for item update action: status change to 'completed' sets completionDate; changing away from 'completed' clears it

**Files to create/modify:**

- `app/components/StatusSelector.tsx`
- `app/components/StatusSelector.test.tsx`
- `app/components/CompletionDate.tsx`
- `app/components/CompletionDate.test.tsx`
- `app/routes/items.$id.ts` — RR7 action using `prisma.item.update()`

---

### Phase 6 — Tag Management

**Observable behavior:** A "Manage Tags" section lets the user create, rename, and delete tags. On each list item, the user can assign or remove tags. Tags are displayed as chips on each item.

**TDD approach:**

1. Write tests for `TagManager` component: create tag, rename tag, delete tag (with confirmation)
2. Write tests for `TagSelector` component on item: displays assigned tags, add/remove tag
3. Write tests for tag CRUD actions
4. Write tests for item tag assignment action

**Files to create/modify:**

- `app/components/TagManager.tsx`
- `app/components/TagManager.test.tsx`
- `app/components/TagSelector.tsx`
- `app/components/TagSelector.test.tsx`
- `app/components/TagChip.tsx`
- `app/routes/tags.ts` — CRUD actions using `prisma.tag.create/update/delete()`
- `app/routes/items.$id.tags.ts` — assign/remove via `prisma.itemTag.create/delete()`
- `app/routes/home.tsx` — loader also returns `prisma.tag.findMany()`

---

### Phase 7 — Filtering & Sorting

**Observable behavior:** A filter bar above the list lets the user filter by status and/or tag. The list updates immediately (URL-based filter params). Items are sorted by `globalPosition` by default, with priority as a secondary sort option.

**TDD approach:**

1. Write tests for `FilterBar` component: renders status options, tag options, selections update URL params
2. Write test for `ReadingList` with filtered data: shows only matching items
3. Write test for home loader: respects `?status=` and `?tagId=` query params
4. Implement filter UI and update loader

**Files to create/modify:**

- `app/components/FilterBar.tsx`
- `app/components/FilterBar.test.tsx`
- `app/routes/home.tsx` — update loader with Prisma `where` clauses and `orderBy`

---

### Phase 8 — Priority Levels

**Observable behavior:** Each list item has a priority selector (High / Medium / Low). Selecting a priority saves it and the list can be sorted by priority. Priority is displayed as a badge on each item.

**TDD approach:**

1. Write test for `PrioritySelector` component: renders current priority, change fires action
2. Write test for item update action: priority change persists via `prisma.item.update()`
3. Write test for sort-by-priority in home loader

**Files to create/modify:**

- `app/components/PrioritySelector.tsx`
- `app/components/PrioritySelector.test.tsx`
- `app/components/PriorityBadge.tsx`
- `app/routes/items.$id.ts` — update action handles priority changes
- `app/routes/home.tsx` — loader supports `?sort=priority`

---

### Phase 9 — Drag-and-Drop Reordering

**Observable behavior:** Items in the list can be reordered by dragging. When no tag filter is active, dragging updates the global order. When filtered by a specific tag, dragging updates that tag's independent order. The new order persists on page reload.

**TDD approach:**

1. Write unit tests for reorder action: verifies `prisma.item.update()` (global) and `prisma.tagItemOrder.update()` (per-tag) are called with correct positions
2. Write integration test for reorder action endpoint
3. (Drag interaction itself tested via manual/visual verification — jsdom cannot simulate pointer events reliably)

**Install:** `@dnd-kit/core` + `@dnd-kit/sortable`

**Files to create/modify:**

- `app/components/SortableBookList.tsx` — wraps ReadingList with dnd-kit context
- `app/components/SortableBookListItem.tsx` — draggable wrapper for BookListItem
- `app/routes/items.reorder.ts` — action using `prisma.$transaction()` to update positions atomically
- `app/routes/home.tsx` — loader returns items ordered by `globalPosition` or per-tag `TagItemOrder.position`
