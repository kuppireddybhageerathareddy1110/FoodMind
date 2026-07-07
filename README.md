# FoodMind

FoodMind is a TypeScript monorepo for an AI-assisted food truck marketplace. It includes a React/Vite frontend, an Express API, generated API clients, Zod validation, Drizzle/Postgres schema definitions, and local fallback seed data for running the product without a database.

## What It Does

- Discover food trucks by cuisine, availability, rating, and text search.
- Browse truck menus and add items to a single-truck cart.
- Place orders and receive a generated tracking code.
- Track order status by order code.
- Book reservations with truck, party size, date, time, notes, and dietary needs.
- Search menus by natural language keywords.
- Chat with a lightweight AI concierge that uses intent detection and truck/menu data.

## Repository Layout

```text
.
├── artifacts/
│   ├── api-server/        # Express API server
│   ├── foodmind/          # Main React/Vite application
│   └── mockup-sandbox/    # Mockup preview sandbox
├── lib/
│   ├── api-client-react/  # Generated React Query API client
│   ├── api-spec/          # OpenAPI contract and Orval config
│   ├── api-zod/           # Generated server-side Zod schemas
│   └── db/                # Drizzle schema and DB client
├── scripts/               # Workspace utility scripts
├── package.json           # Root scripts
├── pnpm-workspace.yaml    # Workspace and package catalog config
└── tsconfig.json          # TypeScript project references for libraries
```

## Prerequisites

- Node.js compatible with this workspace.
- pnpm `11.9.0`.
- Optional: PostgreSQL connection string via `DATABASE_URL`.

The app can run without `DATABASE_URL`; the API falls back to local in-memory seed data for trucks, menus, stats, search, and chat.

## Install

```powershell
pnpm install
```

The workspace intentionally uses pnpm. The `preinstall` script rejects accidental installs with npm, yarn, or bun.

## Run Locally

Start the API:

```powershell
pnpm run dev:api
```

Default API port:

```text
http://127.0.0.1:8080/api/healthz
```

For the current local workflow, the frontend Vite proxy defaults to:

```text
API_TARGET=http://127.0.0.1:18080
```

If you run the API on a different port, either start it on `18080` or override `API_TARGET` when starting the frontend:

```powershell
$env:API_TARGET="http://127.0.0.1:8080"; pnpm run dev:frontend
```

Start the frontend:

```powershell
pnpm run dev:frontend
```

Default frontend URL:

```text
http://127.0.0.1:21465/
```

## Environment Variables

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | No | API: `8080`, frontend: `21465` | Server port for the active package |
| `DATABASE_URL` | No | unset | Enables real Postgres/Drizzle data access |
| `API_TARGET` | No | `http://127.0.0.1:18080` | Frontend dev proxy target for `/api` |
| `BASE_PATH` | No | `/` | Vite app base path |

## Root Scripts

```powershell
pnpm run dev:api       # Build and start the Express API
pnpm run dev:frontend  # Start the FoodMind Vite frontend
pnpm test              # Typecheck all configured projects
pnpm run typecheck     # Same validation target used by test
pnpm run build         # Typecheck and build all workspace packages
```

## Package-Specific Scripts

```powershell
pnpm --filter @workspace/api-server run typecheck
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/foodmind run typecheck
pnpm --filter @workspace/foodmind run build
pnpm --filter @workspace/api-spec run codegen
pnpm --filter @workspace/db run push
```

## API Endpoints

Representative routes:

- `GET /api/healthz`
- `GET /api/trucks`
- `GET /api/trucks/featured`
- `GET /api/trucks/stats`
- `GET /api/trucks/:id`
- `GET /api/trucks/:id/menu`
- `GET /api/menu/search?q=spicy`
- `POST /api/orders`
- `GET /api/orders/:code`
- `POST /api/bookings`
- `POST /api/chat`

The API contract source of truth is `lib/api-spec/openapi.yaml`.

## Local Seed Data

When `DATABASE_URL` is not set, the API uses local seed data from:

```text
artifacts/api-server/src/lib/local-data.ts
```

This keeps local development usable without provisioning Postgres. The fallback covers read-heavy product paths: featured trucks, listings, stats, truck detail, menus, menu search, and chat context.

## Code Generation

The OpenAPI spec drives generated API code:

- `lib/api-client-react/src/generated/` for React Query hooks and schemas.
- `lib/api-zod/src/generated/` for server-side validation schemas.

Regenerate after changing `lib/api-spec/openapi.yaml`:

```powershell
pnpm --filter @workspace/api-spec run codegen
```

Do not manually edit generated files.

## Validation

Before pushing changes:

```powershell
pnpm test
pnpm run build
```

Both commands are expected to pass on this branch.

## Notes

- The cart context lives at `artifacts/foodmind/src/features/cart/cart-context.tsx`.
- The frontend proxies `/api` requests through Vite in development.
- The API can start without a database, but write paths that are not backed by local fallback data still require real persistence for production use.
- `.codex-run/` is ignored and used only for local background process logs.
