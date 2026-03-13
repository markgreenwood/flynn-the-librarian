# Flynn the Librarian — Product Requirements Document

## Overview

Flynn the Librarian is a personal reading and media list manager. It helps a single user track what they want to read, what they're currently reading, and what they've completed — across books and eventually other media formats. The app is designed for single-user use initially, with the door left open for multi-user support in a future iteration.

---

## Core Concepts

### Items

An **item** is any piece of content tracked in the app. In v1, items are books. Future iterations will extend support to articles, blog posts, and other web content.

### Status

Every item has one of three statuses:

- **To Read** — queued for future reading
- **Reading** — currently in progress
- **Completed** — finished

There are no enforced limits on how many items can share any given status. A user may be actively reading multiple books simultaneously.

### Tags

Items can be assigned one or more user-defined **tags** (e.g., "Pleasure reading", "Professional development", "Hobbies"). Tags are created, renamed, and deleted freely by the user. They are the primary organizational structure and enable separate priority queues aligned with different reading goals.

---

## v1 Features

### 1. Book Search and Discovery

- Search for books by title, author, or ISBN using an integrated book database
- Search results display key metadata: title, author, cover image, and description
- Selecting a result adds it to the reading list with all metadata pre-filled
- The user can edit any pre-filled field after adding

### 2. Reading List View

- View all items in a single list
- Filter by status and/or tag
- Sort by priority or other fields
- Each list item shows: title, author, cover thumbnail, status, tags, and priority

### 3. Status Management

- Assign or change the status of any item (To Read / Reading / Completed)
- When an item is marked Completed, the completion date is automatically recorded
- Completion date can be manually edited if needed

### 4. Tag Management

- Create, rename, and delete tags freely
- Assign one or more tags to any item
- Filter the reading list by tag to see only items in that category
- Each tag effectively maintains its own priority-ordered sub-list

### 5. Priority and Ordering

- Within any view, items can be reordered by dragging them up or down
- Items can also be assigned a discrete priority level (High / Medium / Low) as a complement to manual ordering
- Priority order is tracked independently per tag, so "what to read next" for professional development is separate from pleasure reading

---

## Post-v1 Features (Future Iterations)

### Notes and Ratings

- Add free-text personal notes to any item (reflections, quotes, takeaways)
- Assign a personal rating (e.g., 1–5 stars) to any item, especially useful for completed ones

### Non-Book Media

- Add articles, blog posts, and web links by pasting a URL
- The app automatically fetches metadata: title, author/publication, and description
- All existing features (status, tags, priority, notes, ratings) apply equally to non-book items

### Multi-User Support

- Multiple user accounts with independent reading lists
- Each user manages their own items, tags, priorities, and notes

---

## Non-Goals (v1)

- No social features, list sharing, or collaborative lists
- No reading progress tracking (e.g., page number, percentage complete)
- No start date tracking — only completion date is recorded
- No non-book media types
- No integration with e-readers or external reading apps
- No user accounts or authentication
