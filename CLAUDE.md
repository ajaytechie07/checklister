# Checklister

Decision intelligence web app for engineers. Desktop-first, local-first (IndexedDB), dark mode default.

## Stack
- Next.js 16 + React 19 + TypeScript 5 + Tailwind v4
- Dexie v4 (IndexedDB) + dexie-react-hooks (useLiveQuery)
- shadcn/ui primitives (Radix) — components in `/components/ui/`
- cmdk (command palette), sonner (toasts), zustand (UI state only)
- `@anthropic-ai/sdk` — Phase 2, not yet installed

## Architecture
- All data: IndexedDB via Dexie (`/lib/db/schema.ts`)
- Seed templates: `/lib/seeds/index.ts` → loaded on first boot via `loadSeedsIfNeeded()` in AppProviders
- 3-pane workspace: `Workspace` component (LeftRail + center + optional inspector)
- Command palette: `⌘K`, registered in `AppProviders`
- Types: `/types/index.ts`

## Key paths
- DB schema + Dexie instance: `lib/db/schema.ts`
- Seed templates (8): `lib/seeds/index.ts`
- Decision Record builder: `lib/markdown/record.ts`
- Session progress: `lib/session/progress.ts`
- Export/import zip: `lib/export.ts`

## Commands
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — ESLint

## Phases
- **Phase 1** ✅ — Templates, sessions, Decision Records, search, export
- **Phase 2** — `/api/claude` edge proxy, AI co-reviewer (intent classify, in-session probing, session summarizer), reflection loop
- **Phase 3** — Estimation calibrator, pattern detection, personal template forking
- **Phase 4** — Timeline, graph view, integrations (Jira/Linear)

## CSS variables
Tailwind v4 uses `@import "tailwindcss"` in `globals.css`. HSL variables in `:root` and `.dark`.
No `tailwind.config.ts` needed — config inferred from CSS.
