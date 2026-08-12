# SOVRANO API — Backend (Express + TypeScript + Supabase/PostgreSQL)

Layered backend: `routes → controllers → services → repositories → Supabase`.

## Run

```bash
npm install
npm run dev        # tsx watch → http://localhost:4000
npm run build      # tsc → dist/
npm start          # node dist/index.js
npm run typecheck
```

Configuration lives in `.env` (copy from `.env.example`). Secrets are never
exposed to the frontend.

## Database (Supabase / PostgreSQL)

Two interchangeable repository implementations sit behind the same interfaces;
`createRepositories()` selects Supabase when configured, else the in-memory
fallback.

Setup:
1. Create a Supabase project.
2. Fill `server/.env`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`.
3. `npm run db:setup` → applies `db/schema.sql` (idempotent) + seeds 15 products.

On startup the log reads `Repositories: Supabase (PostgreSQL)` and
`/api/health` returns `"db":"supabase"`.

Security: the backend uses the **service role key server-side only** (bypasses
RLS). RLS is enabled on every table; the public/anon key can only *read* the
catalogue and can never INSERT/UPDATE/DELETE. No credentials touch the frontend.

## API endpoints

- Products: `GET /api/products` (category, subcategory, featured, limit), `/featured`, `/:id`, `POST`, `PUT`, `DELETE`
- Categories: `GET /api/categories`, `GET /api/categories/:category/products?subcategory=`
- Orders: `POST /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`
- Customers: `GET /api/customers/:id`
- Health: `GET /api/health`

Errors: `{ error: { code, message, details? } }` (400/404/409/422/500).
