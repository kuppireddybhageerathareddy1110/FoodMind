---
name: FoodMind project
description: Key architectural conventions, gotchas, and decisions for the FoodMind food truck discovery platform.
---

## Express route ordering
Specific routes (`/trucks/featured`, `/trucks/stats`) MUST be registered before param routes (`/trucks/:id`) in the same router, or Express matches the param route first and returns 404.

**Why:** Express matches routes in registration order. `/trucks/featured` matches `/:id` with id="featured", causing a DB lookup that finds nothing.

**How to apply:** Always put static path segments before dynamic `:param` segments in the same Express router file.

## Orval mutation call pattern
All generated mutations use `{ data: BodyType<T> }` wrapper:
```ts
mutation.mutate({ data: { field: value } })
```
Not `mutation.mutate(payload)` directly.

**Why:** Orval generates this shape when using the `body` keyword in OpenAPI. It wraps the body in `{ data }` for the mutation variables type.

## OpenAPI codegen collision fix
Do NOT mix path params and query params with the same name in an endpoint (e.g. `id` as both path param and query param). This causes a `Params` type collision in generated files.

**Why:** Orval generates `GetTruckMenuParams` from both path and query, causing TS2308 duplicate identifier.

## AI chat without LLM
The `/api/chat` route uses intent detection + DB queries — no external LLM API required. To upgrade: replace `generateAIResponse` in `artifacts/api-server/src/routes/chat.ts` with a real LLM call.

## Dark theme
CSS vars in `:root` define the dark night market theme. No `.dark` class toggle needed. Google Fonts `@import url(...)` must be the FIRST line of `index.css` before any `@import "tailwindcss"`.

## Cart context
Cart is single-truck (localStorage key `foodmind-cart`). Adding from a different truck clears existing cart. Uses `@workspace/api-client-react` `MenuItem` type.

## DB seeding
Seed script uses `lib/db/node_modules/pg` directly (not workspace root `node_modules`). Run from `lib/db` directory.
