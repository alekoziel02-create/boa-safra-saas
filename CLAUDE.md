# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Boa Safra Sementes — SaaS web app** for seed production management. Three data modules: CADASTRO (producers), INTEGRADO (contracts), CAMPO (fields/plots). Full spec at `docs/superpowers/specs/2026-03-20-boa-safra-saas-design.md`. Implementation plan at `docs/superpowers/plans/2026-03-21-boa-safra-saas-plan.md`.

## Commands

```bash
npm run dev        # start dev server at http://localhost:3000
npm run build      # production build (also catches TypeScript errors)
npm run lint       # ESLint

node scripts/create-admin.mjs     # create first admin user (requires .env.local)
node scripts/import-excel.mjs <file.xlsx>  # bulk-import Excel data to Supabase
```

No automated test suite — verify features manually via the dev server.

## Stack

Next.js 14 App Router · TypeScript · Tailwind CSS · shadcn/ui · Supabase (Auth + PostgreSQL) · Recharts · SheetJS (xlsx) · React Hook Form + Zod · TanStack Table v8 (manual/server-side pagination) · @supabase/ssr

## Architecture

### Route groups
- `app/(auth)/` — login page, no sidebar, no auth guard
- `app/(dashboard)/` — all protected pages; layout wraps every page with `AppSidebar` + `AppHeader`
- `app/api/` — server-side API routes (all mutations go through here)

### Auth & Roles
- Supabase Auth with cookie-based sessions managed by `@supabase/ssr`
- `middleware.ts` protects all non-`/login` routes via `supabase.auth.getUser()`
- Roles (`admin` | `operador` | `visualizador`) are stored in **`app_metadata.role`** — never `user_metadata`
- `app_metadata` is only writable via the service role key; users cannot escalate their own role
- `useAuth()` hook reads `user.app_metadata.role` client-side for conditional UI rendering
- **All mutations are enforced server-side** in API routes — the UI role checks are a UX layer only

### Supabase client pattern (three clients, never mix them)
| Client | File | Use |
|---|---|---|
| Browser | `lib/supabase/client.ts` | `createBrowserClient` — React components, hooks |
| Server | `lib/supabase/server.ts` | `createServerClient` — Server Components, API route auth checks |
| Admin | `lib/supabase/admin.ts` | `createClient` with `SUPABASE_SERVICE_ROLE_KEY` — **API routes and scripts ONLY** |

`SUPABASE_SERVICE_ROLE_KEY` must **never** appear in a `NEXT_PUBLIC_` variable or be imported in any component.

### Data flow for mutations
```
Component → fetch /api/<entity>  →  API route verifies caller role (server client)
                                  →  executes upsert/insert/update (admin client, bypasses RLS)
```

### Database
- Tables: `cadastro`, `integrado`, `campos`
- RLS: SELECT for all authenticated users; INSERT/UPDATE for `admin` only (enforced via `get_user_role()` SQL function that reads `auth.jwt() -> 'app_metadata' ->> 'role'`)
- DELETE is out of scope — no RLS policy is active for DELETE
- FK: `integrado.cadastro_id → cadastro.id`, `campos.integrado_id → integrado.id`
- KPI aggregation views: `integrado_kpis`, `campo_kpis`
- Full schema in `supabase-schema.sql` — run in Supabase SQL Editor

### Pagination
All tables use **server-side pagination** via Supabase `.range((page-1)*size, page*size-1)`. TanStack Table runs in `manualPagination: true` mode — it never holds the full dataset.

### Excel export
`services/exportExcel.ts` → `exportToExcel(data, filename)` — receives already-filtered/paginated rows, writes `.xlsx` via SheetJS.

### Excel import (CADASTRO)
Client parses the file with SheetJS → sends JSON array to `POST /api/cadastro/import` → API route validates with Zod → admin client upserts (conflict on `cpf_cnpj`).

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server-side only, never NEXT_PUBLIC_
```

Copy `.env.local.example` → `.env.local` and fill in values from Supabase Settings → API.

## Theme

Green Agro: primary `#15803d` (green-700), background `green-agro-50` (`#f0fdf4`), accent `green-300`. Sidebar is white with a green left border on active items. KPI cards have a colored top border. Status badges: blue=CULTIVANDO, yellow=COLHENDO, green=COLHIDO, gray=FINALIZADO, orange=AGUARDANDO.

## Key conventions

- Pages are thin orchestrators — they hold state and wire hooks to components
- Each module (`cadastro/`, `integrado/`, `campo/`) has its own component folder, query file, and hook
- `components/shared/` holds cross-module components: `KpiCard`, `ExportButton`, `DetailModal`
- Table rows show 8 columns; "Ver Detalhes" button opens `DetailModal` with **all** fields
- Admin-only UI elements (Novo, Editar, Importar) are conditionally rendered based on `isAdmin` from `useAuth()`
- The USUÁRIOS page redirects non-admins away client-side and is also protected server-side in `/api/usuarios`
