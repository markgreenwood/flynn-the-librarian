# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Start dev server (localhost:5173) with HMR
npm run build         # Production build
npm run start         # Serve production build
npm run typecheck     # Generate RR7 types + run tsc
npm run test          # Vitest (watch mode)
npm run test:run      # Vitest (run once, for CI)
npm run lint          # ESLint
npm run lint:fix      # ESLint with auto-fix
npm run format        # Prettier (write)
npm run format:check  # Prettier (check only)
```

## Definition of Done

Before declaring any task complete, all four of the following must pass with no errors:

```bash
npm run lint          # No ESLint errors
npm run format:check  # No Prettier formatting violations
npm run typecheck     # No TypeScript errors
npm run test:run      # All tests pass
```

## Architecture

**Flynn the Librarian** is a full-stack [React Router 7](https://reactrouter.com/) application with SSR enabled (`react-router.config.ts`).

### Routing

Routes are defined explicitly in `app/routes.ts` (not file-based auto-discovery). Add new routes here using the `route()` / `index()` / `layout()` helpers from `@react-router/dev/routes`.

### Key conventions

- `app/root.tsx` — root HTML layout, global error boundary, and `<Links>` / `<Scripts>` rendering
- `app/routes/*.tsx` — route modules; export `loader`, `action`, `meta`, and default component
- `~/*` path alias resolves to `app/*` (configured in `tsconfig.json` and `vite.config.ts`)
- TailwindCSS v4 is imported via `app/app.css` using the `@tailwindcss/vite` plugin — no `tailwind.config.js` needed

### Testing

Tests live alongside source files as `*.test.tsx` / `*.test.ts`. The test setup file is `test/setup.ts`.

`vitest.config.ts` is intentionally standalone (uses `@vitejs/plugin-react` + `tsconfigPaths` directly). It does **not** merge from `vite.config.ts` because the `reactRouter()` dev plugin is incompatible with the Vitest runtime.

### Docker

Multi-stage `Dockerfile` is included for production deployments (builds, then runs `npm run start`).
