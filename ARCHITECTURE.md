# FoodMind Architecture

This document describes the current technical architecture, module boundaries, data flow, and operational assumptions for FoodMind.

## System Overview

FoodMind is organized as a pnpm workspace with three application artifacts and several shared libraries.

```mermaid
flowchart LR
  Browser["Browser"]
  Frontend["artifacts/foodmind<br/>React + Vite"]
  Api["artifacts/api-server<br/>Express API"]
  DbLib["lib/db<br/>Drizzle schema/client"]
  Postgres["PostgreSQL"]
  LocalData["local-data.ts<br/>fallback seed data"]
  ApiSpec["lib/api-spec<br/>OpenAPI"]
  ClientGen["lib/api-client-react<br/>Generated hooks"]
  ZodGen["lib/api-zod<br/>Generated schemas"]

  Browser --> Frontend
  Frontend --> ClientGen
  Frontend -- "/api via Vite proxy" --> Api
  Api --> ZodGen
  Api --> DbLib
  DbLib --> Postgres
  Api -. "when DATABASE_URL is unset" .-> LocalData
  ApiSpec --> ClientGen
  ApiSpec --> ZodGen
```

## Workspace Boundaries

### Applications

| Package | Path | Responsibility |
| --- | --- | --- |
| `@workspace/foodmind` | `artifacts/foodmind` | Main customer-facing React app |
| `@workspace/api-server` | `artifacts/api-server` | Express API and route orchestration |
| `@workspace/mockup-sandbox` | `artifacts/mockup-sandbox` | Isolated mockup preview app |

### Libraries

| Package | Path | Responsibility |
| --- | --- | --- |
| `@workspace/db` | `lib/db` | Drizzle schema, database client, exported table types |
| `@workspace/api-spec` | `lib/api-spec` | OpenAPI contract and Orval generation config |
| `@workspace/api-client-react` | `lib/api-client-react` | Generated React Query hooks plus shared fetch wrapper |
| `@workspace/api-zod` | `lib/api-zod` | Generated server-side validation schemas |
| `@workspace/scripts` | `scripts` | Workspace utility scripts |

## Runtime Architecture

### Frontend

The main UI is a Vite React app in `artifacts/foodmind`.

Primary page routes:

- `/` renders the home page, AI chat entry point, stats, and featured trucks.
- `/discover` renders truck search, cuisine filters, and open-now filtering.
- `/trucks/:id` renders truck details, menu sections, and add-to-cart actions.
- `/cart` renders cart review and order creation.
- `/track` renders order status lookup.
- `/book` renders AI-assisted booking plus manual reservation form.
- `/search` renders menu keyword search results.

Important frontend state:

- Cart state is local to the browser and persisted through `localStorage`.
- Cart state lives in `artifacts/foodmind/src/features/cart/cart-context.tsx`.
- API state is handled by generated React Query hooks from `@workspace/api-client-react`.

### API

The Express app is in `artifacts/api-server/src`.

Key files:

- `app.ts` configures middleware and mounts `/api`.
- `index.ts` parses `PORT` and starts the HTTP server.
- `routes/index.ts` composes route modules.
- `routes/trucks.ts` handles truck listings, stats, detail, and menus.
- `routes/menu.ts` handles menu search.
- `routes/orders.ts` handles order creation and tracking.
- `routes/bookings.ts` handles reservation creation.
- `routes/chat.ts` handles lightweight AI concierge responses.
- `lib/local-data.ts` provides local seed data when `DATABASE_URL` is unset.

### Database

Database schema lives in `lib/db/src/schema`.

Tables:

- `trucks`
- `menu_items`
- `orders`
- `bookings`

The DB client is exported from `lib/db/src/index.ts`.

Important behavior:

- If `DATABASE_URL` is set, `@workspace/db` creates a real `pg.Pool` and Drizzle client.
- If `DATABASE_URL` is unset, `@workspace/db` exports proxies that throw only when DB access is attempted.
- API read routes that support local development check `hasDatabaseUrl` and use `local-data.ts` instead of touching the DB.

This design lets `/api/healthz` and read-heavy local UI flows work without a database while preserving explicit failure for unsupported DB-backed operations.

## Data Flow

### Read Flow

```mermaid
sequenceDiagram
  participant UI as React Page
  participant Hook as Generated React Query Hook
  participant Vite as Vite Dev Proxy
  participant API as Express Route
  participant DB as Drizzle/Postgres
  participant Seed as local-data.ts

  UI->>Hook: call useGetFeaturedTrucks()
  Hook->>Vite: GET /api/trucks/featured
  Vite->>API: proxy request
  alt DATABASE_URL set
    API->>DB: query trucks table
    DB-->>API: truck rows
  else DATABASE_URL unset
    API->>Seed: read localTrucks
    Seed-->>API: seeded trucks
  end
  API-->>Hook: JSON response
  Hook-->>UI: typed query data
```

### API Contract Flow

```mermaid
flowchart TD
  Spec["lib/api-spec/openapi.yaml"]
  Orval["Orval codegen"]
  Client["lib/api-client-react/src/generated"]
  Zod["lib/api-zod/src/generated"]
  Frontend["React pages/components"]
  Server["Express route validation"]

  Spec --> Orval
  Orval --> Client
  Orval --> Zod
  Client --> Frontend
  Zod --> Server
```

The OpenAPI spec is the contract source of truth. Generated files should be regenerated, not edited by hand.

## Local Development Modes

### With Database

Set `DATABASE_URL`, start the API, and run the frontend.

Expected behavior:

- API uses Postgres through Drizzle.
- Orders and bookings are persisted.
- Drizzle schema changes should be pushed with `pnpm --filter @workspace/db run push`.

### Without Database

Leave `DATABASE_URL` unset.

Expected behavior:

- Health checks work.
- Truck listings, featured trucks, stats, truck detail, truck menus, menu search, and chat use local seed data.
- Production persistence is not available.

## Vite Proxy

The frontend uses Vite server proxying for API calls.

Default:

```text
API_TARGET=http://127.0.0.1:18080
```

Configured in:

```text
artifacts/foodmind/vite.config.ts
```

This prevents `/api/*` from being served as frontend HTML during development.

## Validation Strategy

The current validation targets are:

- `pnpm test`
- `pnpm run typecheck`
- `pnpm run build`

`pnpm test` maps to typechecking because no unit test framework is currently configured.

The build pipeline:

1. Typechecks library project references with `tsc --build`.
2. Typechecks app artifacts and scripts.
3. Builds packages that expose a `build` script.

## Design Decisions

### Contract-First API

OpenAPI drives generated frontend hooks and server Zod schemas. This keeps route behavior, client call signatures, and runtime validation aligned.

### Generated Code Boundary

Generated files live under:

- `lib/api-client-react/src/generated`
- `lib/api-zod/src/generated`

Do not manually edit generated code. Update `lib/api-spec/openapi.yaml`, then run codegen.

### Local Seed Data Instead of Mandatory Postgres

Local UI development should not require provisioning infrastructure. Seed data keeps the main browsing/search/chat paths available even when `DATABASE_URL` is not configured.

### Single-Truck Cart

The cart intentionally supports one truck at a time. Adding an item from a different truck resets the previous cart. This matches a practical food truck checkout model.

### Feature-Oriented Cart Location

Cart state is a product feature, not a generic utility. It lives under:

```text
artifacts/foodmind/src/features/cart/cart-context.tsx
```

### Dev Runtime Logs

Local background process logs are written to `.codex-run/`, which is ignored by Git.

## Common Maintenance Tasks

### Regenerate API Code

```powershell
pnpm --filter @workspace/api-spec run codegen
```

Run this after changing `lib/api-spec/openapi.yaml`.

### Push DB Schema

```powershell
pnpm --filter @workspace/db run push
```

Run this after changing Drizzle schema files.

### Validate Before Push

```powershell
pnpm test
pnpm run build
```

## Known Constraints

- There is no dedicated unit/integration test suite yet.
- `pnpm test` is currently a typecheck alias.
- Local seed data is deterministic and useful for development, but it is not a substitute for production persistence.
- `gh` is not installed in the current environment, so PR creation must be done through the pushed branch URL or another GitHub client.
- `artifacts/mockup-sandbox/src/.generated/mockup-components.ts` may show line-ending-only changes locally; avoid staging it unless intentional.
