# FoodMind

AI-powered food truck discovery, ordering, and booking platform — semantic menu search, live cart/checkout, and a conversational AI concierge.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/foodmind run dev` — run the frontend (port 21465, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (artifact `foodmind`, `/`)
- API: Express 5 (artifact `api-server`, `/api`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — Drizzle schema: trucks, menu_items, orders, bookings
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — generated React Query hooks and Zod schemas
- `lib/api-zod/src/generated/` — generated Zod validation schemas for server-side use
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/foodmind/src/pages/` — React page components
- `artifacts/foodmind/src/components/` — shared UI components
- `artifacts/foodmind/src/lib/cart-context.tsx` — cart state (localStorage-persisted)

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed hooks on client, Zod schemas on server. Never edit generated files.
- Dark mode by default (no class toggle needed) — CSS vars in `:root` define the night market theme.
- Cart is single-truck: adding from a different truck clears the existing cart (matches real food truck UX).
- AI chat uses intent detection + DB queries (no external LLM API required) — scales to real LLM later by swapping the `generateAIResponse` function.
- Express route order: `/trucks/featured` and `/trucks/stats` must be registered before `/trucks/:id`.

## Product

- **Home** (`/`) — Hero with live AI chat, platform stats, featured trucks grid
- **Discover** (`/discover`) — Full truck listing with search, cuisine filters, open-now toggle
- **Truck Detail** (`/trucks/:id`) — Truck info, categorized menu, add-to-cart, per-menu AI chat
- **Cart** (`/cart`) — Review items, enter name/phone/notes, place order → returns order code
- **Track Order** (`/track`) — Enter order code to see real-time status timeline
- **AI Concierge** (`/book`) — Conversational AI + reservation form with truck/date/time/dietary
- **Semantic Search** (`/search`) — Natural-language search across all menus, add-to-cart from results

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change.
- Run `pnpm --filter @workspace/db run push` after any Drizzle schema change.
- `@import url(...)` for Google Fonts must be the FIRST line of `index.css`.
- Orval generated types: mutations use `{ data: BodyType<T> }` wrapper pattern.
- Do NOT add leaf workspace packages (artifacts) to root `tsconfig.json` references.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
