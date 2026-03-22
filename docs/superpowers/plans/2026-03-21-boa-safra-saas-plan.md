# Boa Safra SaaS — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete SaaS web app for Boa Safra Sementes with authentication, role-based permissions, CADASTRO/INTEGRADO/CAMPO/USUÁRIOS modules, KPI dashboards, charts, and Excel export/import.

**Architecture:** Next.js 14 App Router with server-side pagination via Supabase `.range()`, role stored in `app_metadata.role` (service-role-only write), RLS enforcing read-for-all / write-for-admin at the database level. API routes handle all mutations server-side using the service role key, which never reaches the browser.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS (Green Agro theme), shadcn/ui, Supabase Auth + PostgreSQL, Recharts, SheetJS (xlsx), React Hook Form + Zod, TanStack Table v8, @supabase/ssr

**Spec:** `docs/superpowers/specs/2026-03-20-boa-safra-saas-design.md`

---

## File Map

### Created (new files)
```
app/(auth)/layout.tsx
app/(auth)/login/page.tsx
app/(dashboard)/layout.tsx
app/(dashboard)/dados/cadastro/page.tsx
app/(dashboard)/dados/integrado/page.tsx
app/(dashboard)/dados/campo/page.tsx
app/(dashboard)/usuarios/page.tsx
app/api/cadastro/route.ts
app/api/cadastro/import/route.ts
app/api/integrado/route.ts
app/api/campo/route.ts
app/api/usuarios/route.ts
app/globals.css
app/layout.tsx
components/layout/AppSidebar.tsx
components/layout/AppHeader.tsx
components/shared/KpiCard.tsx
components/shared/ExportButton.tsx
components/shared/FilterBar.tsx
components/shared/DetailModal.tsx
components/cadastro/CadastroTable.tsx
components/cadastro/CadastroForm.tsx
components/cadastro/CadastroImport.tsx
components/integrado/IntegradoFilters.tsx
components/integrado/IntegradoKpis.tsx
components/integrado/IntegradoCharts.tsx
components/integrado/IntegradoTable.tsx
components/integrado/IntegradoForm.tsx
components/campo/CampoFilters.tsx
components/campo/CampoKpis.tsx
components/campo/CampoCharts.tsx
components/campo/CampoTable.tsx
components/campo/CampoForm.tsx
components/usuarios/UsuariosTable.tsx
components/usuarios/UsuarioForm.tsx
hooks/useAuth.ts
hooks/useCadastro.ts
hooks/useDebounce.ts
hooks/useIntegrado.ts
hooks/useCampo.ts
lib/supabase/client.ts
lib/supabase/server.ts
lib/supabase/admin.ts
lib/supabase/queries/cadastro.ts
lib/supabase/queries/integrado.ts
lib/supabase/queries/campo.ts
lib/utils/index.ts
services/exportExcel.ts
types/index.ts
middleware.ts
supabase-schema.sql
.env.local.example
scripts/create-admin.mjs
scripts/import-excel.mjs
```

---

## Task 1: Initialize Next.js 14 Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `tailwind.config.ts`

- [ ] **Step 1: Initialize project**

```bash
cd "c:/Users/alexandro.kozie/Desktop/APP - BOA SAFRA/APP 2"
npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir no --import-alias "@/*"
```

- [ ] **Step 2: Install all dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr \
  @tanstack/react-table \
  recharts \
  xlsx \
  react-hook-form @hookform/resolvers zod \
  lucide-react \
  date-fns \
  sonner \
  clsx tailwind-merge

npm install -D @types/node
```

- [ ] **Step 3: Install shadcn/ui**

```bash
npx shadcn@latest init
# Choose: TypeScript=yes, style=default, base color=slate, CSS variables=yes
```

- [ ] **Step 4: Add shadcn components**

```bash
npx shadcn@latest add button input label select dialog table badge card skeleton toast tabs
```

- [ ] **Step 5: Verify dev server starts**

```bash
npm run dev
# Expected: http://localhost:3000 returns default Next.js page
```

- [ ] **Step 6: Commit**

```bash
git init
git add .
git commit -m "feat: initialize Next.js 14 project with dependencies"
```

---

## Task 2: Configure Tailwind Green Agro Theme

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `app/globals.css`

- [ ] **Step 1: Update tailwind.config.ts**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#15803d",
          foreground: "#ffffff",
        },
        "green-agro": {
          50: "#f0fdf4",
          100: "#dcfce7",
          300: "#86efac",
          500: "#22c55e",
          700: "#15803d",
          900: "#14532d",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

- [ ] **Step 2: Update app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 240 100% 98%;
    --foreground: 222.2 84% 4.9%;
    --radius: 0.5rem;
    --primary: 142 76% 36%;
    --primary-foreground: 0 0% 100%;
  }

  body {
    @apply bg-green-agro-50 text-gray-900;
    font-family: var(--font-geist-sans), Inter, sans-serif;
  }
}
```

- [ ] **Step 3: Verify theme renders**

Run `npm run dev` and confirm the background is the green-50 tone.

- [ ] **Step 4: Commit**

```bash
git add tailwind.config.ts app/globals.css
git commit -m "feat: configure Green Agro visual theme"
```

---

## Task 3: Types

**Files:**
- Create: `types/index.ts`

- [ ] **Step 1: Write types/index.ts**

```typescript
// types/index.ts

export type UserRole = "admin" | "operador" | "visualizador";

// ─── CADASTRO ────────────────────────────────────────────────
export interface Cadastro {
  id: string;
  nome: string;
  cpf_cnpj: string | null;
  codigo_postal: string | null;
  regiao: string | null;
  rua: string | null;
  cidade: string | null;
  bairro: string | null;
  uf: string | null;
  inscricao_estadual: string | null;
  created_at: string;
  updated_at: string;
}
export type CadastroInsert = Omit<Cadastro, "id" | "created_at" | "updated_at">;
export type CadastroUpdate = Partial<CadastroInsert>;

// ─── INTEGRADO ───────────────────────────────────────────────
export type StatusPlantio =
  | "CULTIVANDO"
  | "COLHENDO"
  | "COLHIDO"
  | "FINALIZADO"
  | "AGUARDANDO";

export interface Integrado {
  id: string;
  cadastro_id: string | null;
  cod_fornecedor: string | null;
  codigo: string | null;
  codigo_coop: string | null;
  renasem: string | null;
  art: string | null;
  nome_produtor: string | null;
  tipo_contrato: string | null;
  local_beneficiamento: string | null;
  safra: string | null;
  inscricao_estadual: string | null;
  integrado: string | null;
  propriedade: string | null;
  municipio: string | null;
  uf: string | null;
  cod_responsavel: string | null;
  responsavel: string | null;
  assistente: string | null;
  cultivar: string | null;
  obtentor: string | null;
  tecnologia: string | null;
  area_ha: number | null;
  meta_ha: number | null;
  area_plantada_ha: number | null;
  diferenca: number | null;
  yield_val: number | null;
  toneladas: number | null;
  status_plantio: StatusPlantio | null;
  tipo_campo: string | null;
  produtividade_est_ton: number | null;
  status_pedido: string | null;
  nr_pedido: string | null;
  nr_contrato: string | null;
  cultivar_uf: string | null;
  pop_recomendada: number | null;
  pop_plantada: number | null;
  volume_calculado_bag: number | null;
  volume_bag: number | null;
  volume_diferenca_bag: number | null;
  tratamento: string | null;
  valor_total: number | null;
  valor_ha: number | null;
  obs: string | null;
  created_at: string;
  updated_at: string;
}
export type IntegradoInsert = Omit<Integrado, "id" | "created_at" | "updated_at">;
export type IntegradoUpdate = Partial<IntegradoInsert>;

// KPIs view
export interface IntegradoKpis {
  total_contratos: number;
  area_total: number;
  cultivando: number;
  colhendo: number;
  colhido: number;
  finalizado: number;
  aguardando: number;
  volume_total_bag: number;
  valor_total: number;
}

// ─── CAMPO ───────────────────────────────────────────────────
export interface Campo {
  id: string;
  integrado_id: string | null;
  codigo_coop: string | null;
  codigo_campo: string | null;
  renasem: string | null;
  produtor: string | null;
  local_beneficiamento: string | null;
  safra: string | null;
  cooperado: string | null;
  cpf_cnpj: string | null;
  propriedade: string | null;
  inscricao_estadual: string | null;
  talhao: string | null;
  irrigacao: string | null;
  municipio: string | null;
  uf: string | null;
  responsavel: string | null;
  assistente: string | null;
  cultivar: string | null;
  obtentor: string | null;
  tecnologia: string | null;
  cat_base: string | null;
  cat_inscricao: string | null;
  area_ha: number | null;
  estande: number | null;
  cultura_anterior: string | null;
  produtividade_sc60kg: number | null;
  volume_kg: number | null;
  ciclo: string | null;
  data_base: string | null;
  data_plantio_inicio: string | null;
  data_plantio_fim: string | null;
  mes: string | null;
  semana_plantio: string | null;
  latitude: number | null;
  longitude: number | null;
  prazo_inscricao: string | null;
  prev_florescimento: string | null;
  prev_enchimento: string | null;
  estadio_fenologico: string | null;
  prev_colheita: string | null;
  prev_semana_colheita: string | null;
  situacao: string | null;
  data_colheita: string | null;
  area_colhida: number | null;
  area_descartada: number | null;
  nota: string | null;
  motivo: string | null;
  created_at: string;
  updated_at: string;
}
export type CampoInsert = Omit<Campo, "id" | "created_at" | "updated_at">;
export type CampoUpdate = Partial<CampoInsert>;

export interface CampoKpis {
  total_campos: number;
  area_total: number;
  area_colhida: number;
  volume_total_kg: number;
  produtividade_media: number;
}

// ─── USUÁRIO ─────────────────────────────────────────────────
export interface AppUser {
  id: string;
  email: string;
  nome: string;
  role: UserRole;
  created_at: string;
}
```

- [ ] **Step 2: Commit**

```bash
git add types/index.ts
git commit -m "feat: add TypeScript types for all entities"
```

---

## Task 4: Supabase Schema

**Files:**
- Create: `supabase-schema.sql`

- [ ] **Step 1: Write supabase-schema.sql**

```sql
-- ──────────────────────────────────────────────
-- ENUMS
-- ──────────────────────────────────────────────
CREATE TYPE status_plantio_enum AS ENUM (
  'CULTIVANDO', 'COLHENDO', 'COLHIDO', 'FINALIZADO', 'AGUARDANDO'
);

-- ──────────────────────────────────────────────
-- TABELA: cadastro
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cadastro (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome             TEXT NOT NULL,
  cpf_cnpj         TEXT UNIQUE,
  codigo_postal    TEXT,
  regiao           TEXT,
  rua              TEXT,
  cidade           TEXT,
  bairro           TEXT,
  uf               TEXT,
  inscricao_estadual TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- TABELA: integrado
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS integrado (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cadastro_id           UUID REFERENCES cadastro(id) ON DELETE SET NULL,
  cod_fornecedor        TEXT,
  codigo                TEXT,
  codigo_coop           TEXT,
  renasem               TEXT,
  art                   TEXT,
  nome_produtor         TEXT,
  tipo_contrato         TEXT,
  local_beneficiamento  TEXT,
  safra                 TEXT,
  inscricao_estadual    TEXT,
  integrado             TEXT,
  propriedade           TEXT,
  municipio             TEXT,
  uf                    TEXT,
  cod_responsavel       TEXT,
  responsavel           TEXT,
  assistente            TEXT,
  cultivar              TEXT,
  obtentor              TEXT,
  tecnologia            TEXT,
  area_ha               NUMERIC,
  meta_ha               NUMERIC,
  area_plantada_ha      NUMERIC,
  diferenca             NUMERIC,
  yield_val             NUMERIC,
  toneladas             NUMERIC,
  status_plantio        status_plantio_enum,
  tipo_campo            TEXT,
  produtividade_est_ton NUMERIC,
  status_pedido         TEXT,
  nr_pedido             TEXT,
  nr_contrato           TEXT,
  cultivar_uf           TEXT,
  pop_recomendada       NUMERIC,
  pop_plantada          NUMERIC,
  volume_calculado_bag  NUMERIC,
  volume_bag            NUMERIC,
  volume_diferenca_bag  NUMERIC,
  tratamento            TEXT,
  valor_total           NUMERIC,
  valor_ha              NUMERIC,
  obs                   TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- TABELA: campos
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS campos (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integrado_id          UUID REFERENCES integrado(id) ON DELETE SET NULL,
  codigo_coop           TEXT,
  codigo_campo          TEXT,
  renasem               TEXT,
  produtor              TEXT,
  local_beneficiamento  TEXT,
  safra                 TEXT,
  cooperado             TEXT,
  cpf_cnpj              TEXT,
  propriedade           TEXT,
  inscricao_estadual    TEXT,
  talhao                TEXT,
  irrigacao             TEXT,
  municipio             TEXT,
  uf                    TEXT,
  responsavel           TEXT,
  assistente            TEXT,
  cultivar              TEXT,
  obtentor              TEXT,
  tecnologia            TEXT,
  cat_base              TEXT,
  cat_inscricao         TEXT,
  area_ha               NUMERIC,
  estande               NUMERIC,
  cultura_anterior      TEXT,
  produtividade_sc60kg  NUMERIC,
  volume_kg             NUMERIC,
  ciclo                 TEXT,
  data_base             DATE,
  data_plantio_inicio   DATE,
  data_plantio_fim      DATE,
  mes                   TEXT,
  semana_plantio        TEXT,
  latitude              NUMERIC,
  longitude             NUMERIC,
  prazo_inscricao       DATE,
  prev_florescimento    DATE,
  prev_enchimento       DATE,
  estadio_fenologico    TEXT,
  prev_colheita         DATE,
  prev_semana_colheita  TEXT,
  situacao              TEXT,
  data_colheita         DATE,
  area_colhida          NUMERIC,
  area_descartada       NUMERIC,
  nota                  TEXT,
  motivo                TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────
-- updated_at trigger
-- ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cadastro_updated_at
  BEFORE UPDATE ON cadastro
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_integrado_updated_at
  BEFORE UPDATE ON integrado
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_campos_updated_at
  BEFORE UPDATE ON campos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ──────────────────────────────────────────────
-- ROLE FUNCTION (reads app_metadata)
-- ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role'),
    'visualizador'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- ──────────────────────────────────────────────
-- RLS
-- ──────────────────────────────────────────────
ALTER TABLE cadastro ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrado ENABLE ROW LEVEL SECURITY;
ALTER TABLE campos ENABLE ROW LEVEL SECURITY;

-- SELECT: todos autenticados
CREATE POLICY "leitura_autenticados" ON cadastro FOR SELECT TO authenticated USING (true);
CREATE POLICY "leitura_autenticados" ON integrado FOR SELECT TO authenticated USING (true);
CREATE POLICY "leitura_autenticados" ON campos    FOR SELECT TO authenticated USING (true);

-- INSERT: apenas admin
CREATE POLICY "escrita_admin" ON cadastro  FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "escrita_admin" ON integrado FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "escrita_admin" ON campos    FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');

-- UPDATE: apenas admin
CREATE POLICY "edicao_admin" ON cadastro  FOR UPDATE TO authenticated USING (get_user_role() = 'admin');
CREATE POLICY "edicao_admin" ON integrado FOR UPDATE TO authenticated USING (get_user_role() = 'admin');
CREATE POLICY "edicao_admin" ON campos    FOR UPDATE TO authenticated USING (get_user_role() = 'admin');

-- ──────────────────────────────────────────────
-- VIEW: integrado_kpis
-- ──────────────────────────────────────────────
CREATE OR REPLACE VIEW integrado_kpis AS
SELECT
  COUNT(*)                                          AS total_contratos,
  COALESCE(SUM(area_ha), 0)                         AS area_total,
  COUNT(*) FILTER (WHERE status_plantio = 'CULTIVANDO')  AS cultivando,
  COUNT(*) FILTER (WHERE status_plantio = 'COLHENDO')    AS colhendo,
  COUNT(*) FILTER (WHERE status_plantio = 'COLHIDO')     AS colhido,
  COUNT(*) FILTER (WHERE status_plantio = 'FINALIZADO')  AS finalizado,
  COUNT(*) FILTER (WHERE status_plantio = 'AGUARDANDO')  AS aguardando,
  COALESCE(SUM(volume_bag), 0)                      AS volume_total_bag,
  COALESCE(SUM(valor_total), 0)                     AS valor_total
FROM integrado;

-- ──────────────────────────────────────────────
-- VIEW: campo_kpis
-- ──────────────────────────────────────────────
CREATE OR REPLACE VIEW campo_kpis AS
SELECT
  COUNT(*)                                     AS total_campos,
  COALESCE(SUM(area_ha), 0)                    AS area_total,
  COALESCE(SUM(area_colhida), 0)               AS area_colhida,
  COALESCE(SUM(volume_kg), 0)                  AS volume_total_kg,
  COALESCE(AVG(produtividade_sc60kg), 0)       AS produtividade_media
FROM campos;
```

- [ ] **Step 2: Run in Supabase SQL Editor**

Go to your Supabase project → SQL Editor → paste the entire `supabase-schema.sql` → Run.
Expected: all tables, triggers, functions and views created without errors.

- [ ] **Step 3: Commit**

```bash
git add supabase-schema.sql
git commit -m "feat: add complete database schema with RLS and KPI views"
```

---

## Task 5: Environment Files + Supabase Clients

**Files:**
- Create: `.env.local.example`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/admin.ts`
- Create: `lib/utils/index.ts`

- [ ] **Step 1: Create .env.local.example**

```bash
# .env.local.example
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
```

Copy to `.env.local` and fill in real values from Supabase Settings → API.

- [ ] **Step 2: Create lib/supabase/client.ts**

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 3: Create lib/supabase/server.ts**

```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function createServerSupabaseClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}
```

- [ ] **Step 4: Create lib/supabase/admin.ts**

```typescript
// WARNING: Uses service role key — ONLY import in API routes and scripts.
// Never import in components or client-side code.
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
```

- [ ] **Step 5: Create lib/utils/index.ts**

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number | null | undefined, decimals = 0) {
  if (n == null) return "—";
  return n.toLocaleString("pt-BR", { maximumFractionDigits: decimals });
}

export function formatCurrency(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("pt-BR");
}
```

- [ ] **Step 6: Commit**

```bash
git add .env.local.example lib/
git commit -m "feat: add supabase clients and utility helpers"
```

---

## Task 6: Middleware + Root Layout

**Files:**
- Create: `middleware.ts`
- Create: `app/layout.tsx`

- [ ] **Step 1: Create middleware.ts**

```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes("favicon")
  ) {
    return NextResponse.next();
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (user && pathname === "/login") {
    return NextResponse.redirect(new URL("/dados/integrado", request.url));
  }

  if (!user && !pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && pathname === "/") {
    return NextResponse.redirect(new URL("/dados/integrado", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$).*)"],
};
```

- [ ] **Step 2: Create app/layout.tsx**

```typescript
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Boa Safra — Sistema de Gestão",
  description: "Sistema SaaS de gestão de sementes",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={geist.className}>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add middleware.ts app/layout.tsx
git commit -m "feat: add middleware route protection and root layout"
```

---

## Task 7: Auth Layout + Login Page

**Files:**
- Create: `app/(auth)/layout.tsx`
- Create: `app/(auth)/login/page.tsx`

- [ ] **Step 1: Create app/(auth)/layout.tsx**

```typescript
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-green-agro-50 flex items-center justify-center">
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Create app/(auth)/login/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Leaf, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast.error("Credenciais inválidas. Verifique e-mail e senha.");
      setLoading(false);
      return;
    }

    router.push("/dados/integrado");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-green-agro-100 p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 bg-green-agro-700 rounded-full flex items-center justify-center mb-4">
          <Leaf className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-green-agro-700">Boa Safra</h1>
        <p className="text-sm text-gray-500 mt-1">Sistema de Gestão de Sementes</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full bg-green-agro-700 hover:bg-green-agro-900"
          disabled={loading}
        >
          {loading ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Entrando...</>
          ) : (
            "Entrar"
          )}
        </Button>
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Verify login page**

Open `http://localhost:3000/login` — should show the green Boa Safra login card.
Test with wrong credentials → toast error appears.
Test with correct credentials → redirects to `/dados/integrado`.

- [ ] **Step 4: Commit**

```bash
git add app/(auth)/
git commit -m "feat: add login page with Supabase auth"
```

---

## Task 8: useAuth Hook

**Files:**
- Create: `hooks/useAuth.ts`

- [ ] **Step 1: Create hooks/useAuth.ts**

```typescript
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { UserRole } from "@/types";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>("visualizador");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      // role is in app_metadata (set by service role only)
      const r = (user?.app_metadata?.role as UserRole) ?? "visualizador";
      setRole(r);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      const r = (session?.user?.app_metadata?.role as UserRole) ?? "visualizador";
      setRole(r);
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    user,
    role,
    loading,
    isAdmin: role === "admin",
    canWrite: role === "admin",
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add hooks/useAuth.ts
git commit -m "feat: add useAuth hook reading role from app_metadata"
```

---

## Task 9: Dashboard Layout (Sidebar + Header)

**Files:**
- Create: `components/layout/AppSidebar.tsx`
- Create: `components/layout/AppHeader.tsx`
- Create: `app/(dashboard)/layout.tsx`

- [ ] **Step 1: Create components/layout/AppSidebar.tsx**

```typescript
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  Leaf, Users, Database, BarChart3, Map, LogOut
} from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { href: "/dados/cadastro",  label: "Cadastro",  icon: Database },
  { href: "/dados/integrado", label: "Integrado", icon: BarChart3 },
  { href: "/dados/campo",     label: "Campo",     icon: Map },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin } = useAuth();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Sessão encerrada");
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div className="w-9 h-9 bg-green-agro-700 rounded-lg flex items-center justify-center">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-green-agro-700 text-lg leading-tight">
          Boa Safra
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-green-agro-50 text-green-agro-700 border-l-4 border-green-agro-700 pl-2"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/usuarios"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              pathname.startsWith("/usuarios")
                ? "bg-green-agro-50 text-green-agro-700 border-l-4 border-green-agro-700 pl-2"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <Users className="w-4 h-4" />
            Usuários
          </Link>
        )}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Create components/layout/AppHeader.tsx**

```typescript
"use client";

import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";

interface AppHeaderProps {
  title: string;
}

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  operador: "Operador",
  visualizador: "Visualizador",
};

export function AppHeader({ title }: AppHeaderProps) {
  const { user, role } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">{user?.email}</span>
        <Badge
          variant="outline"
          className="border-green-agro-700 text-green-agro-700"
        >
          {roleLabels[role] ?? role}
        </Badge>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Create app/(dashboard)/layout.tsx**

```typescript
import { AppSidebar } from "@/components/layout/AppSidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 bg-green-agro-50">
        {children}
      </main>
    </div>
  );
}
```

- [ ] **Step 4: Verify layout**

After login, visit `/dados/integrado` — sidebar should show on the left with nav items.

- [ ] **Step 5: Commit**

```bash
git add components/layout/ app/(dashboard)/layout.tsx
git commit -m "feat: add dashboard layout with sidebar and header"
```

---

## Task 10: Shared Components

**Files:**
- Create: `components/shared/KpiCard.tsx`
- Create: `services/exportExcel.ts`
- Create: `components/shared/ExportButton.tsx`
- Create: `components/shared/DetailModal.tsx`

- [ ] **Step 1: Create components/shared/KpiCard.tsx**

```typescript
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  colorClass?: string;
}

export function KpiCard({ label, value, icon, colorClass = "border-green-agro-700" }: KpiCardProps) {
  return (
    <div className={cn("bg-white rounded-xl border-t-4 p-4 shadow-sm", colorClass)}>
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
        {icon && <span className="text-green-agro-700">{icon}</span>}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
```

- [ ] **Step 2: Create services/exportExcel.ts**

```typescript
import * as XLSX from "xlsx";

export function exportToExcel(
  data: Record<string, unknown>[],
  filename: string
): void {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Dados");
  XLSX.writeFile(workbook, `${filename}-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
```

- [ ] **Step 3: Create components/shared/ExportButton.tsx**

```typescript
"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { exportToExcel } from "@/services/exportExcel";

interface ExportButtonProps {
  getData: () => Record<string, unknown>[];
  filename: string;
}

export function ExportButton({ getData, filename }: ExportButtonProps) {
  function handleExport() {
    const data = getData();
    exportToExcel(data, filename);
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      className="border-green-agro-700 text-green-agro-700 hover:bg-green-agro-50"
    >
      <Download className="w-4 h-4 mr-2" />
      Exportar Excel
    </Button>
  );
}
```

- [ ] **Step 4: Create components/shared/DetailModal.tsx**

```typescript
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DetailField {
  label: string;
  value: string | number | null | undefined;
}

interface DetailModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  fields: DetailField[];
}

export function DetailModal({ open, onClose, title, fields }: DetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">{title}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {fields.map(({ label, value }) => (
            <div key={label} className="space-y-0.5">
              <p className="text-xs text-gray-500 font-medium">{label}</p>
              <p className="text-sm text-gray-800">{value ?? "—"}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add components/shared/ services/
git commit -m "feat: add shared KpiCard, ExportButton, DetailModal components"
```

---

## Task 11: CADASTRO Queries + Hook

**Files:**
- Create: `lib/supabase/queries/cadastro.ts`
- Create: `hooks/useCadastro.ts`

- [ ] **Step 1: Create lib/supabase/queries/cadastro.ts**

```typescript
import { createClient } from "@/lib/supabase/client";
import type { CadastroInsert, CadastroUpdate } from "@/types";

export async function getCadastroList(search = "", page = 1, pageSize = 20) {
  const supabase = createClient();
  let query = supabase
    .from("cadastro")
    .select("*", { count: "exact" })
    .order("nome")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search) {
    query = query.or(`nome.ilike.%${search}%,cpf_cnpj.ilike.%${search}%`);
  }

  return query;
}

export async function getCadastroNomes() {
  const supabase = createClient();
  return supabase.from("cadastro").select("id, nome").order("nome");
}
```

- [ ] **Step 2: Create hooks/useCadastro.ts**

```typescript
"use client";

import { useEffect, useState, useCallback } from "react";
import { getCadastroList } from "@/lib/supabase/queries/cadastro";
import type { Cadastro } from "@/types";

export function useCadastro(search = "", page = 1, pageSize = 20) {
  const [data, setData] = useState<Cadastro[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: rows, count: total, error: err } = await getCadastroList(search, page, pageSize);
    if (err) {
      setError(err.message);
    } else {
      setData(rows ?? []);
      setCount(total ?? 0);
    }
    setLoading(false);
  }, [search, page, pageSize]);

  useEffect(() => { load(); }, [load]);

  return { data, count, loading, error, reload: load };
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/supabase/queries/cadastro.ts hooks/useCadastro.ts
git commit -m "feat: add cadastro queries and useCadastro hook"
```

---

## Task 12: CADASTRO API Routes

**Files:**
- Create: `app/api/cadastro/route.ts`
- Create: `app/api/cadastro/import/route.ts`

- [ ] **Step 1: Create app/api/cadastro/route.ts**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getCallerRole() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (user?.app_metadata?.role as string) ?? null;
}

export async function POST(req: NextRequest) {
  const role = await getCallerRole();
  if (role !== "admin") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const body = await req.json();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cadastro")
    .insert(body)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const role = await getCallerRole();
  if (role !== "admin") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { id, ...body } = await req.json();
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cadastro")
    .update(body)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
```

- [ ] **Step 2: Create app/api/cadastro/import/route.ts**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { z } from "zod";

const rowSchema = z.object({
  nome: z.string().min(1),
  cpf_cnpj: z.string().optional().nullable(),
  codigo_postal: z.string().optional().nullable(),
  regiao: z.string().optional().nullable(),
  rua: z.string().optional().nullable(),
  cidade: z.string().optional().nullable(),
  bairro: z.string().optional().nullable(),
  uf: z.string().optional().nullable(),
  inscricao_estadual: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const role = user?.app_metadata?.role;

  if (role !== "admin") {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const body = await req.json();
  const rows = z.array(rowSchema).parse(body);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("cadastro")
    .upsert(rows, { onConflict: "cpf_cnpj" })
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ count: data?.length ?? 0 });
}
```

- [ ] **Step 3: Commit**

```bash
git add app/api/cadastro/
git commit -m "feat: add cadastro API routes with admin-only enforcement"
```

---

## Task 13: CADASTRO Components + Page

**Files:**
- Create: `components/cadastro/CadastroTable.tsx`
- Create: `components/cadastro/CadastroForm.tsx`
- Create: `components/cadastro/CadastroImport.tsx`
- Create: `app/(dashboard)/dados/cadastro/page.tsx`

- [ ] **Step 1: Create components/cadastro/CadastroTable.tsx**

```typescript
"use client";

import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, ChevronLeft, ChevronRight } from "lucide-react";
import type { Cadastro } from "@/types";

interface CadastroTableProps {
  data: Cadastro[];
  count: number;
  page: number;
  pageSize: number;
  loading: boolean;
  isAdmin: boolean;
  onPageChange: (page: number) => void;
  onEdit: (row: Cadastro) => void;
}

export function CadastroTable({
  data,
  count,
  page,
  pageSize,
  loading,
  isAdmin,
  onPageChange,
  onEdit,
}: CadastroTableProps) {
  const totalPages = Math.ceil(count / pageSize);

  const columns: ColumnDef<Cadastro>[] = [
    { accessorKey: "nome",              header: "Nome" },
    { accessorKey: "cpf_cnpj",          header: "CPF/CNPJ" },
    { accessorKey: "cidade",            header: "Cidade" },
    { accessorKey: "uf",                header: "UF" },
    { accessorKey: "regiao",            header: "Região" },
    { accessorKey: "inscricao_estadual", header: "Insc. Estadual" },
    ...(isAdmin
      ? [{
          id: "actions",
          header: "Ações",
          cell: ({ row }: { row: { original: Cadastro } }) => (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="w-4 h-4" />
            </Button>
          ),
        } as ColumnDef<Cadastro>]
      : []),
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: totalPages,
  });

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>Nenhum registro encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="bg-green-agro-50">
                {hg.headers.map((h) => (
                  <TableHead key={h.id} className="text-green-agro-700 font-semibold text-xs uppercase">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="hover:bg-green-agro-50/50">
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="text-sm">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-gray-500">
          {count} registros — Página {page} de {totalPages}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create components/cadastro/CadastroForm.tsx**

```typescript
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Cadastro } from "@/types";

const schema = z.object({
  nome:               z.string().min(1, "Nome é obrigatório"),
  cpf_cnpj:           z.string().optional().nullable(),
  codigo_postal:      z.string().optional().nullable(),
  regiao:             z.string().optional().nullable(),
  rua:                z.string().optional().nullable(),
  cidade:             z.string().optional().nullable(),
  bairro:             z.string().optional().nullable(),
  uf:                 z.string().max(2).optional().nullable(),
  inscricao_estadual: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface CadastroFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Cadastro | null;
}

export function CadastroForm({ open, onClose, onSaved, initial }: CadastroFormProps) {
  const isEdit = !!initial;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({
      resolver: zodResolver(schema),
      defaultValues: initial ?? {},
    });

  async function onSubmit(values: FormData) {
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit ? { ...values, id: initial!.id } : values;

    const res = await fetch("/api/cadastro", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error ?? "Erro ao salvar");
      return;
    }

    toast.success(isEdit ? "Cadastro atualizado" : "Cadastro criado");
    reset();
    onClose();
    onSaved();
  }

  const field = (name: keyof FormData, label: string, placeholder = "") => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} placeholder={placeholder} {...register(name)} />
      {errors[name] && <p className="text-xs text-red-500">{errors[name]?.message}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Cadastro" : "Novo Cadastro"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {field("nome",               "Nome *",              "Nome completo")}
          {field("cpf_cnpj",           "CPF / CNPJ",          "000.000.000-00")}
          {field("cidade",             "Cidade")}
          {field("uf",                 "UF",                  "SP")}
          {field("regiao",             "Região")}
          {field("rua",                "Rua / Endereço")}
          {field("bairro",             "Bairro")}
          {field("codigo_postal",      "CEP",                 "00000-000")}
          {field("inscricao_estadual", "Inscrição Estadual")}

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button
              type="submit"
              className="bg-green-agro-700 hover:bg-green-agro-900"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 3: Create components/cadastro/CadastroImport.tsx**

```typescript
"use client";

import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CadastroImportProps {
  onImported: () => void;
}

export function CadastroImport({ onImported }: CadastroImportProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);

    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws);

    // Map Excel columns to DB columns
    const mapped = (rows as Record<string, unknown>[]).map((r) => ({
      nome:               r["NOME"] ?? r["nome"] ?? null,
      cpf_cnpj:           r["CPF/CNPJ"] ?? r["cpf_cnpj"] ?? null,
      cidade:             r["CIDADE"] ?? r["cidade"] ?? null,
      uf:                 r["UF"] ?? r["uf"] ?? null,
      regiao:             r["REGIÃO"] ?? r["REGIAO"] ?? r["regiao"] ?? null,
      rua:                r["RUA"] ?? r["rua"] ?? null,
      bairro:             r["BAIRRO"] ?? r["bairro"] ?? null,
      codigo_postal:      r["CEP"] ?? r["codigo_postal"] ?? null,
      inscricao_estadual: r["INSCRIÇÃO ESTADUAL"] ?? r["inscricao_estadual"] ?? null,
    })).filter((r) => r.nome);

    const res = await fetch("/api/cadastro/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mapped),
    });

    setLoading(false);
    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error ?? "Erro na importação");
      return;
    }
    const { count } = await res.json();
    toast.success(`${count} registros importados com sucesso`);
    onImported();
    if (ref.current) ref.current.value = "";
  }

  return (
    <div>
      <input
        ref={ref}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFile}
      />
      <Button
        variant="outline"
        size="sm"
        className="border-green-agro-700 text-green-agro-700 hover:bg-green-agro-50"
        disabled={loading}
        onClick={() => ref.current?.click()}
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Importando...</>
        ) : (
          <><Upload className="w-4 h-4 mr-2" /> Importar Excel</>
        )}
      </Button>
    </div>
  );
}
```

- [ ] **Step 4: Create app/(dashboard)/dados/cadastro/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { CadastroTable } from "@/components/cadastro/CadastroTable";
import { CadastroForm } from "@/components/cadastro/CadastroForm";
import { CadastroImport } from "@/components/cadastro/CadastroImport";
import { ExportButton } from "@/components/shared/ExportButton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { useCadastro } from "@/hooks/useCadastro";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import type { Cadastro } from "@/types";

export default function CadastroPage() {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);
  const { data, count, loading, reload } = useCadastro(debouncedSearch, page, 20);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Cadastro | null>(null);

  function openNew() { setEditing(null); setFormOpen(true); }
  function openEdit(row: Cadastro) { setEditing(row); setFormOpen(true); }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Cadastro" />

      <div className="flex-1 p-6 space-y-4">
        {/* Toolbar */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar por nome ou CPF/CNPJ..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9"
            />
          </div>
          <ExportButton
            getData={() => data as unknown as Record<string, unknown>[]}
            filename="cadastro"
          />
          {isAdmin && (
            <>
              <CadastroImport onImported={reload} />
              <Button
                size="sm"
                className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={openNew}
              >
                <Plus className="w-4 h-4 mr-1" /> Novo Cadastro
              </Button>
            </>
          )}
        </div>

        {/* Table */}
        <CadastroTable
          data={data}
          count={count}
          page={page}
          pageSize={20}
          loading={loading}
          isAdmin={isAdmin}
          onPageChange={setPage}
          onEdit={openEdit}
        />
      </div>

      <CadastroForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
        initial={editing}
      />
    </div>
  );
}
```

- [ ] **Step 5: Add useDebounce hook**

Create `hooks/useDebounce.ts`:
```typescript
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
```

- [ ] **Step 6: Verify CADASTRO page**

Visit `/dados/cadastro` — should show table with search, export button.
As admin: "Novo Cadastro" and "Importar Excel" buttons visible, edit pencil icons in rows.
As non-admin: only table + export visible.

- [ ] **Step 7: Commit**

```bash
git add components/cadastro/ app/(dashboard)/dados/cadastro/ hooks/useDebounce.ts
git commit -m "feat: complete CADASTRO module (table, form, import, page)"
```

---

## Task 14: INTEGRADO Queries + Hook + API Route

**Files:**
- Create: `lib/supabase/queries/integrado.ts`
- Create: `hooks/useIntegrado.ts`
- Create: `app/api/integrado/route.ts`

- [ ] **Step 1: Create lib/supabase/queries/integrado.ts**

```typescript
import { createClient } from "@/lib/supabase/client";
import type { IntegradoInsert, IntegradoUpdate } from "@/types";

export interface IntegradoFilters {
  search?: string;
  safra?: string;
  uf?: string;
  municipio?: string;
  responsavel?: string;
  cultivar?: string;
  status_plantio?: string;
  tipo_campo?: string;
  tipo_contrato?: string;
  page?: number;
  pageSize?: number;
}

export async function getIntegradoList({
  search = "",
  safra = "",
  uf = "",
  municipio = "",
  responsavel = "",
  cultivar = "",
  status_plantio = "",
  tipo_campo = "",
  tipo_contrato = "",
  page = 1,
  pageSize = 20,
}: IntegradoFilters = {}) {
  const supabase = createClient();
  let query = supabase
    .from("integrado")
    .select("*", { count: "exact" })
    .order("nome_produtor")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search) {
    query = query.or(
      `nome_produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%`
    );
  }
  if (safra)          query = query.eq("safra",          safra);
  if (uf)             query = query.eq("uf",             uf);
  if (municipio)      query = query.ilike("municipio",   `%${municipio}%`);
  if (responsavel)    query = query.ilike("responsavel", `%${responsavel}%`);
  if (cultivar)       query = query.ilike("cultivar",    `%${cultivar}%`);
  if (status_plantio) query = query.eq("status_plantio", status_plantio);
  if (tipo_campo)     query = query.eq("tipo_campo",     tipo_campo);
  if (tipo_contrato)  query = query.eq("tipo_contrato",  tipo_contrato);

  return query;
}

export async function getIntegradoKpis() {
  const supabase = createClient();
  return supabase.from("integrado_kpis").select("*").single();
}

export async function getIntegradoFilterOptions() {
  const supabase = createClient();
  const [safras, ufs, statuses, tipos, contratos] = await Promise.all([
    supabase.from("integrado").select("safra").order("safra"),
    supabase.from("integrado").select("uf").order("uf"),
    supabase.from("integrado").select("status_plantio").order("status_plantio"),
    supabase.from("integrado").select("tipo_campo").order("tipo_campo"),
    supabase.from("integrado").select("tipo_contrato").order("tipo_contrato"),
  ]);
  return {
    safras:        [...new Set(safras.data?.map((r) => r.safra).filter(Boolean))],
    ufs:           [...new Set(ufs.data?.map((r) => r.uf).filter(Boolean))],
    statuses:      [...new Set(statuses.data?.map((r) => r.status_plantio).filter(Boolean))],
    tiposCampo:    [...new Set(tipos.data?.map((r) => r.tipo_campo).filter(Boolean))],
    tiposContrato: [...new Set(contratos.data?.map((r) => r.tipo_contrato).filter(Boolean))],
  };
}
```

- [ ] **Step 2: Create hooks/useIntegrado.ts**

```typescript
"use client";

import { useEffect, useState, useCallback } from "react";
import { getIntegradoList, getIntegradoKpis, getIntegradoFilterOptions, type IntegradoFilters } from "@/lib/supabase/queries/integrado";
import type { Integrado, IntegradoKpis } from "@/types";

export function useIntegrado(filters: IntegradoFilters) {
  const [data, setData]     = useState<Integrado[]>([]);
  const [count, setCount]   = useState(0);
  const [kpis, setKpis]     = useState<IntegradoKpis | null>(null);
  const [options, setOptions] = useState<Awaited<ReturnType<typeof getIntegradoFilterOptions>> | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [list, kpisRes, opts] = await Promise.all([
      getIntegradoList(filters),
      getIntegradoKpis(),
      getIntegradoFilterOptions(),
    ]);
    setData(list.data ?? []);
    setCount(list.count ?? 0);
    setKpis(kpisRes.data as IntegradoKpis);
    setOptions(opts);
    setLoading(false);
  }, [JSON.stringify(filters)]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  return { data, count, kpis, options, loading, reload: load };
}
```

- [ ] **Step 3: Create app/api/integrado/route.ts**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getCallerRole() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (user?.app_metadata?.role as string) ?? null;
}

export async function POST(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });

  const body = await req.json();
  const admin = createAdminClient();
  const { data, error } = await admin.from("integrado").insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });

  const { id, ...body } = await req.json();
  const admin = createAdminClient();
  const { data, error } = await admin.from("integrado").update(body).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
```

- [ ] **Step 4: Commit**

```bash
git add lib/supabase/queries/integrado.ts hooks/useIntegrado.ts app/api/integrado/
git commit -m "feat: add integrado queries, hook, and API route"
```

---

## Task 15: INTEGRADO Components + Page

**Files:**
- Create: `components/integrado/IntegradoFilters.tsx`
- Create: `components/integrado/IntegradoKpis.tsx`
- Create: `components/integrado/IntegradoCharts.tsx`
- Create: `components/integrado/IntegradoTable.tsx`
- Create: `components/integrado/IntegradoForm.tsx`
- Create: `app/(dashboard)/dados/integrado/page.tsx`

- [ ] **Step 1: Create components/integrado/IntegradoFilters.tsx**

```typescript
"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface FilterOptions {
  safras: string[];
  ufs: string[];
  statuses: string[];
  tiposCampo: string[];
  tiposContrato: string[];
}

interface IntegradoFiltersProps {
  filters: {
    search: string;
    safra: string;
    uf: string;
    municipio: string;
    responsavel: string;
    cultivar: string;
    status_plantio: string;
    tipo_campo: string;
    tipo_contrato: string;
  };
  options: FilterOptions | null;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

const SELECT_ALL = "__all__";

function toSelectValue(v: string) { return v || SELECT_ALL; }
function fromSelectValue(v: string) { return v === SELECT_ALL ? "" : v; }

export function IntegradoFilters({ filters, options, onChange, onClear }: IntegradoFiltersProps) {
  const selectFilter = (key: string, label: string, items: string[]) => (
    <Select
      value={toSelectValue(filters[key as keyof typeof filters])}
      onValueChange={(v) => onChange(key, fromSelectValue(v))}
    >
      <SelectTrigger className="w-40 text-sm">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={SELECT_ALL}>Todos</SelectItem>
        {items.map((item) => (
          <SelectItem key={item} value={item}>{item}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="bg-white rounded-xl border p-4 space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Text search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar produtor, cultivar..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-9 w-56 text-sm"
          />
        </div>

        {selectFilter("safra",          "Safra",         options?.safras ?? [])}
        {selectFilter("uf",             "UF",            options?.ufs ?? [])}
        {selectFilter("status_plantio", "Status",        options?.statuses ?? [])}
        {selectFilter("tipo_campo",     "Tipo Campo",    options?.tiposCampo ?? [])}
        {selectFilter("tipo_contrato",  "Tipo Contrato", options?.tiposContrato ?? [])}

        {/* Text inputs for free-text filters */}
        <Input
          placeholder="Município"
          value={filters.municipio}
          onChange={(e) => onChange("municipio", e.target.value)}
          className="w-36 text-sm"
        />
        <Input
          placeholder="Responsável"
          value={filters.responsavel}
          onChange={(e) => onChange("responsavel", e.target.value)}
          className="w-36 text-sm"
        />
        <Input
          placeholder="Cultivar"
          value={filters.cultivar}
          onChange={(e) => onChange("cultivar", e.target.value)}
          className="w-36 text-sm"
        />

        <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
          <X className="w-4 h-4 mr-1" /> Limpar
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create components/integrado/IntegradoKpis.tsx**

```typescript
import { KpiCard } from "@/components/shared/KpiCard";
import { formatNumber, formatCurrency } from "@/lib/utils";
import type { IntegradoKpis } from "@/types";
import { Sprout, AreaChart, Leaf } from "lucide-react";

export function IntegradoKpis({ kpis }: { kpis: IntegradoKpis | null }) {
  if (!kpis) return null;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      <KpiCard label="Total Contratos"  value={formatNumber(kpis.total_contratos)} icon={<AreaChart className="w-4 h-4" />} />
      <KpiCard label="Área Total (ha)"  value={formatNumber(kpis.area_total, 1)} />
      <KpiCard label="Cultivando"       value={formatNumber(kpis.cultivando)}   colorClass="border-blue-500" />
      <KpiCard label="Colhendo"         value={formatNumber(kpis.colhendo)}     colorClass="border-yellow-500" />
      <KpiCard label="Colhido"          value={formatNumber(kpis.colhido)}      colorClass="border-green-agro-700" />
      <KpiCard label="Finalizado"       value={formatNumber(kpis.finalizado)}   colorClass="border-gray-400" />
      <KpiCard label="Aguardando"       value={formatNumber(kpis.aguardando)}   colorClass="border-orange-400" />
      <KpiCard label="Volume (bags)"    value={formatNumber(kpis.volume_total_bag)} icon={<Sprout className="w-4 h-4" />} />
      <KpiCard label="Valor Total"      value={formatCurrency(kpis.valor_total)} icon={<Leaf className="w-4 h-4" />} />
    </div>
  );
}
```

- [ ] **Step 3: Create components/integrado/IntegradoCharts.tsx**

```typescript
"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import type { Integrado } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  CULTIVANDO: "#3b82f6",
  COLHENDO:   "#eab308",
  COLHIDO:    "#15803d",
  FINALIZADO: "#9ca3af",
  AGUARDANDO: "#f97316",
};

interface IntegradoChartsProps {
  data: Integrado[];
}

function groupBy<T>(arr: T[], key: keyof T): Record<string, T[]> {
  return arr.reduce((acc, item) => {
    const k = String(item[key] ?? "Outros");
    acc[k] = [...(acc[k] ?? []), item];
    return acc;
  }, {} as Record<string, T[]>);
}

export function IntegradoCharts({ data }: IntegradoChartsProps) {
  // Área por UF
  const byUf = Object.entries(groupBy(data, "uf"))
    .map(([uf, rows]) => ({
      uf: uf || "N/I",
      area: rows.reduce((s, r) => s + (r.area_ha ?? 0), 0),
    }))
    .sort((a, b) => b.area - a.area)
    .slice(0, 10);

  // Volume por Cultivar
  const byCultivar = Object.entries(groupBy(data, "cultivar"))
    .map(([cultivar, rows]) => ({
      cultivar: cultivar || "N/I",
      volume: rows.reduce((s, r) => s + (r.volume_bag ?? 0), 0),
    }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 8);

  // Status pizza
  const byStatus = Object.entries(groupBy(data, "status_plantio"))
    .map(([status, rows]) => ({ name: status || "N/I", value: rows.length }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Barras: Área por UF */}
      <div className="bg-white rounded-xl border p-4 lg:col-span-1">
        <p className="text-sm font-semibold text-gray-700 mb-3">Área (ha) por UF</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byUf}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="uf" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number) => v.toFixed(1) + " ha"} />
            <Bar dataKey="area" fill="#15803d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Barras: Volume por Cultivar */}
      <div className="bg-white rounded-xl border p-4 lg:col-span-1">
        <p className="text-sm font-semibold text-gray-700 mb-3">Volume (bags) por Cultivar</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byCultivar} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="cultivar" tick={{ fontSize: 10 }} width={80} />
            <Tooltip />
            <Bar dataKey="volume" fill="#86efac" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pizza: Status */}
      <div className="bg-white rounded-xl border p-4 lg:col-span-1">
        <p className="text-sm font-semibold text-gray-700 mb-3">Distribuição por Status</p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={byStatus}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={70}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {byStatus.map((entry, i) => (
                <Cell
                  key={i}
                  fill={STATUS_COLORS[entry.name] ?? "#d1fae5"}
                />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create components/integrado/IntegradoTable.tsx**

Pattern identical to `CadastroTable` but with Integrado columns. Key differences:
- 8 columns: `nome_produtor`, `safra`, `uf`, `municipio`, `cultivar`, `area_ha`, `status_plantio`, `valor_total`
- Badge colored by `status_plantio`
- "Ver Detalhes" button (Eye icon) that opens `DetailModal` with ALL fields
- "Editar" button (Pencil icon, admin only)

```typescript
"use client";

import {
  useReactTable, getCoreRowModel, flexRender, type ColumnDef,
} from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { DetailModal } from "@/components/shared/DetailModal";
import { formatNumber, formatCurrency } from "@/lib/utils";
import type { Integrado } from "@/types";
import { useState } from "react";

const STATUS_BADGE: Record<string, string> = {
  CULTIVANDO: "bg-blue-100 text-blue-700",
  COLHENDO:   "bg-yellow-100 text-yellow-700",
  COLHIDO:    "bg-green-100 text-green-700",
  FINALIZADO: "bg-gray-100 text-gray-700",
  AGUARDANDO: "bg-orange-100 text-orange-700",
};

function integradoDetailFields(row: Integrado) {
  return [
    { label: "Cod. Fornecedor",       value: row.cod_fornecedor },
    { label: "Código",                value: row.codigo },
    { label: "Código Coop",           value: row.codigo_coop },
    { label: "RENASEM",               value: row.renasem },
    { label: "ART",                   value: row.art },
    { label: "Nome Produtor",         value: row.nome_produtor },
    { label: "Tipo Contrato",         value: row.tipo_contrato },
    { label: "Local Beneficiamento",  value: row.local_beneficiamento },
    { label: "Safra",                 value: row.safra },
    { label: "Insc. Estadual",        value: row.inscricao_estadual },
    { label: "Integrado",             value: row.integrado },
    { label: "Propriedade",           value: row.propriedade },
    { label: "Município",             value: row.municipio },
    { label: "UF",                    value: row.uf },
    { label: "Cod. Responsável",      value: row.cod_responsavel },
    { label: "Responsável",           value: row.responsavel },
    { label: "Assistente",            value: row.assistente },
    { label: "Cultivar",              value: row.cultivar },
    { label: "Obtentor",              value: row.obtentor },
    { label: "Tecnologia",            value: row.tecnologia },
    { label: "Área (ha)",             value: formatNumber(row.area_ha, 2) },
    { label: "Meta (ha)",             value: formatNumber(row.meta_ha, 2) },
    { label: "Área Plantada (ha)",    value: formatNumber(row.area_plantada_ha, 2) },
    { label: "Diferença",             value: formatNumber(row.diferenca, 2) },
    { label: "Yield",                 value: formatNumber(row.yield_val, 2) },
    { label: "Toneladas",             value: formatNumber(row.toneladas, 2) },
    { label: "Status Plantio",        value: row.status_plantio },
    { label: "Tipo Campo",            value: row.tipo_campo },
    { label: "Produtividade Est.",    value: formatNumber(row.produtividade_est_ton, 2) },
    { label: "Status Pedido",         value: row.status_pedido },
    { label: "Nº Pedido",             value: row.nr_pedido },
    { label: "Nº Contrato",           value: row.nr_contrato },
    { label: "Cultivar UF",          value: row.cultivar_uf },
    { label: "Pop. Recomendada",      value: formatNumber(row.pop_recomendada) },
    { label: "Pop. Plantada",         value: formatNumber(row.pop_plantada) },
    { label: "Vol. Calculado (bag)",  value: formatNumber(row.volume_calculado_bag) },
    { label: "Volume (bag)",          value: formatNumber(row.volume_bag) },
    { label: "Vol. Diferença (bag)",  value: formatNumber(row.volume_diferenca_bag) },
    { label: "Tratamento",            value: row.tratamento },
    { label: "Valor Total",           value: formatCurrency(row.valor_total) },
    { label: "Valor/ha",              value: formatCurrency(row.valor_ha) },
    { label: "Obs.",                  value: row.obs },
  ];
}

interface IntegradoTableProps {
  data: Integrado[];
  count: number;
  page: number;
  pageSize: number;
  loading: boolean;
  isAdmin: boolean;
  onPageChange: (p: number) => void;
  onEdit: (row: Integrado) => void;
}

export function IntegradoTable({ data, count, page, pageSize, loading, isAdmin, onPageChange, onEdit }: IntegradoTableProps) {
  const [detail, setDetail] = useState<Integrado | null>(null);
  const totalPages = Math.ceil(count / pageSize);

  const columns: ColumnDef<Integrado>[] = [
    { accessorKey: "nome_produtor", header: "Produtor" },
    { accessorKey: "safra",         header: "Safra" },
    { accessorKey: "uf",            header: "UF" },
    { accessorKey: "municipio",     header: "Município" },
    { accessorKey: "cultivar",      header: "Cultivar" },
    {
      accessorKey: "area_ha",
      header: "Área (ha)",
      cell: ({ row }) => formatNumber(row.original.area_ha, 1),
    },
    {
      accessorKey: "status_plantio",
      header: "Status",
      cell: ({ row }) => {
        const s = row.original.status_plantio ?? "";
        return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[s] ?? ""}`}>{s}</span>;
      },
    },
    {
      accessorKey: "valor_total",
      header: "Valor Total",
      cell: ({ row }) => formatCurrency(row.original.valor_total),
    },
    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setDetail(row.original)}>
            <Eye className="w-4 h-4" />
          </Button>
          {isAdmin && (
            <Button variant="ghost" size="sm" onClick={() => onEdit(row.original)}>
              <Pencil className="w-4 h-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel(), manualPagination: true, pageCount: totalPages });

  if (loading) return <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>;
  if (!data.length) return <div className="text-center py-12 text-gray-400">Nenhum registro encontrado</div>;

  return (
    <>
      <div className="space-y-3">
        <div className="rounded-lg border bg-white overflow-hidden">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="bg-green-agro-50">
                  {hg.headers.map((h) => (
                    <TableHead key={h.id} className="text-green-agro-700 font-semibold text-xs uppercase">
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-green-agro-50/50">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-gray-500">{count} registros — Página {page} de {totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft className="w-4 h-4" /></Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}><ChevronRight className="w-4 h-4" /></Button>
          </div>
        </div>
      </div>

      {detail && (
        <DetailModal
          open={!!detail}
          onClose={() => setDetail(null)}
          title={`Detalhes — ${detail.nome_produtor ?? ""}`}
          fields={integradoDetailFields(detail)}
        />
      )}
    </>
  );
}
```

- [ ] **Step 5: Create components/integrado/IntegradoForm.tsx**

Pattern mirrors `CadastroForm`. Key fields to include in the form (admin-only modal):
`nome_produtor`, `safra`, `uf`, `municipio`, `cultivar`, `area_ha`, `status_plantio`, `tipo_campo`, `tipo_contrato`, `responsavel`, `assistente`, `valor_total`, `volume_bag`, `obs`.
All other fields optional — keep form focused on the most important ones.

```typescript
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Integrado } from "@/types";

const STATUS_OPTIONS = ["CULTIVANDO", "COLHENDO", "COLHIDO", "FINALIZADO", "AGUARDANDO"];

const schema = z.object({
  nome_produtor:  z.string().min(1, "Obrigatório"),
  safra:          z.string().optional().nullable(),
  uf:             z.string().max(2).optional().nullable(),
  municipio:      z.string().optional().nullable(),
  cultivar:       z.string().optional().nullable(),
  area_ha:        z.coerce.number().optional().nullable(),
  status_plantio: z.string().optional().nullable(),
  tipo_campo:     z.string().optional().nullable(),
  tipo_contrato:  z.string().optional().nullable(),
  responsavel:    z.string().optional().nullable(),
  assistente:     z.string().optional().nullable(),
  valor_total:    z.coerce.number().optional().nullable(),
  volume_bag:     z.coerce.number().optional().nullable(),
  obs:            z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface IntegradoFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Integrado | null;
}

export function IntegradoForm({ open, onClose, onSaved, initial }: IntegradoFormProps) {
  const isEdit = !!initial;
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema), defaultValues: initial ?? {} });

  async function onSubmit(values: FormData) {
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit ? { ...values, id: initial!.id } : values;
    const res = await fetch("/api/integrado", {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    if (!res.ok) { const e = await res.json(); toast.error(e.error ?? "Erro"); return; }
    toast.success(isEdit ? "Integrado atualizado" : "Integrado criado");
    reset(); onClose(); onSaved();
  }

  const tf = (name: keyof FormData, label: string, placeholder = "") => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} placeholder={placeholder} {...register(name)} />
      {errors[name] && <p className="text-xs text-red-500">{errors[name]?.message as string}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Integrado" : "Novo Integrado"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-3">
          {tf("nome_produtor", "Produtor *")}
          {tf("safra",         "Safra")}
          {tf("uf",            "UF")}
          {tf("municipio",     "Município")}
          {tf("cultivar",      "Cultivar")}
          {tf("area_ha",       "Área (ha)")}

          <div className="space-y-1">
            <Label>Status Plantio</Label>
            <Select
              value={watch("status_plantio") ?? ""}
              onValueChange={(v) => setValue("status_plantio", v)}
            >
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {tf("tipo_campo",    "Tipo Campo")}
          {tf("tipo_contrato", "Tipo Contrato")}
          {tf("responsavel",   "Responsável")}
          {tf("assistente",    "Assistente")}
          {tf("valor_total",   "Valor Total")}
          {tf("volume_bag",    "Volume (bag)")}
          <div className="col-span-2 space-y-1">
            <Label>Obs.</Label>
            <Input {...register("obs")} />
          </div>

          <DialogFooter className="col-span-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="bg-green-agro-700 hover:bg-green-agro-900" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 6: Create app/(dashboard)/dados/integrado/page.tsx**

```typescript
"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { IntegradoFilters } from "@/components/integrado/IntegradoFilters";
import { IntegradoKpis } from "@/components/integrado/IntegradoKpis";
import { IntegradoCharts } from "@/components/integrado/IntegradoCharts";
import { IntegradoTable } from "@/components/integrado/IntegradoTable";
import { IntegradoForm } from "@/components/integrado/IntegradoForm";
import { ExportButton } from "@/components/shared/ExportButton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useIntegrado } from "@/hooks/useIntegrado";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import type { Integrado } from "@/types";

const INITIAL_FILTERS = {
  search: "", safra: "", uf: "", municipio: "",
  responsavel: "", cultivar: "", status_plantio: "", tipo_campo: "", tipo_contrato: "",
};

export default function IntegradoPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 300);

  const { data, count, kpis, options, loading, reload } = useIntegrado({
    ...filters,
    search: debouncedSearch,
    page,
    pageSize: 20,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Integrado | null>(null);

  function setFilter(key: string, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Integrado" />

      <div className="flex-1 p-6 space-y-5">
        {/* Filters */}
        <IntegradoFilters
          filters={filters}
          options={options}
          onChange={setFilter}
          onClear={clearFilters}
        />

        {/* KPIs */}
        <IntegradoKpis kpis={kpis} />

        {/* Charts */}
        {!loading && data.length > 0 && <IntegradoCharts data={data} />}

        {/* Toolbar */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{count} registros</p>
          <div className="flex gap-2">
            <ExportButton
              getData={() => data as unknown as Record<string, unknown>[]}
              filename="integrado"
            />
            {isAdmin && (
              <Button
                size="sm"
                className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={() => { setEditing(null); setFormOpen(true); }}
              >
                <Plus className="w-4 h-4 mr-1" /> Novo Integrado
              </Button>
            )}
          </div>
        </div>

        {/* Table */}
        <IntegradoTable
          data={data}
          count={count}
          page={page}
          pageSize={20}
          loading={loading}
          isAdmin={isAdmin}
          onPageChange={setPage}
          onEdit={(row) => { setEditing(row); setFormOpen(true); }}
        />
      </div>

      <IntegradoForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
        initial={editing}
      />
    </div>
  );
}
```

- [ ] **Step 7: Verify INTEGRADO page**

Visit `/dados/integrado` — filters bar, KPI cards, 3 charts, table with "Ver Detalhes" modal showing all fields.

- [ ] **Step 8: Commit**

```bash
git add components/integrado/ app/(dashboard)/dados/integrado/
git commit -m "feat: complete INTEGRADO module with filters, KPIs, charts, table, form"
```

---

## Task 16: CAMPO Queries + Hook + API Route

**Files:**
- Create: `lib/supabase/queries/campo.ts`
- Create: `hooks/useCampo.ts`
- Create: `app/api/campo/route.ts`

- [ ] **Step 1: Create lib/supabase/queries/campo.ts**

```typescript
import { createClient } from "@/lib/supabase/client";

export interface CampoFilters {
  search?: string;
  produtor?: string;
  local_beneficiamento?: string;
  cooperado?: string;
  propriedade?: string;
  cultivar?: string;
  talhao?: string;
  page?: number;
  pageSize?: number;
}

export async function getCampoList({
  search = "",
  produtor = "",
  local_beneficiamento = "",
  cooperado = "",
  propriedade = "",
  cultivar = "",
  talhao = "",
  page = 1,
  pageSize = 20,
}: CampoFilters = {}) {
  const supabase = createClient();
  let query = supabase
    .from("campos")
    .select("*", { count: "exact" })
    .order("produtor")
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (search)               query = query.or(`produtor.ilike.%${search}%,cultivar.ilike.%${search}%,municipio.ilike.%${search}%`);
  if (produtor)             query = query.ilike("produtor",             `%${produtor}%`);
  if (local_beneficiamento) query = query.ilike("local_beneficiamento", `%${local_beneficiamento}%`);
  if (cooperado)            query = query.ilike("cooperado",            `%${cooperado}%`);
  if (propriedade)          query = query.ilike("propriedade",          `%${propriedade}%`);
  if (cultivar)             query = query.ilike("cultivar",             `%${cultivar}%`);
  if (talhao)               query = query.ilike("talhao",               `%${talhao}%`);

  return query;
}

export async function getCampoKpis() {
  const supabase = createClient();
  return supabase.from("campo_kpis").select("*").single();
}
```

- [ ] **Step 2: Create hooks/useCampo.ts**

```typescript
"use client";

import { useEffect, useState, useCallback } from "react";
import { getCampoList, getCampoKpis, type CampoFilters } from "@/lib/supabase/queries/campo";
import type { Campo, CampoKpis } from "@/types";

export function useCampo(filters: CampoFilters) {
  const [data, setData]   = useState<Campo[]>([]);
  const [count, setCount] = useState(0);
  const [kpis, setKpis]   = useState<CampoKpis | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [list, kpisRes] = await Promise.all([
      getCampoList(filters),
      getCampoKpis(),
    ]);
    setData(list.data ?? []);
    setCount(list.count ?? 0);
    setKpis(kpisRes.data as CampoKpis);
    setLoading(false);
  }, [JSON.stringify(filters)]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  return { data, count, kpis, loading, reload: load };
}
```

- [ ] **Step 3: Create app/api/campo/route.ts**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getCallerRole() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return (user?.app_metadata?.role as string) ?? null;
}

export async function POST(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  const body = await req.json();
  const admin = createAdminClient();
  const { data, error } = await admin.from("campos").insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function PUT(req: NextRequest) {
  if ((await getCallerRole()) !== "admin")
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  const { id, ...body } = await req.json();
  const admin = createAdminClient();
  const { data, error } = await admin.from("campos").update(body).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
```

- [ ] **Step 4: Commit**

```bash
git add lib/supabase/queries/campo.ts hooks/useCampo.ts app/api/campo/
git commit -m "feat: add campo queries, hook, and API route"
```

---

## Task 17: CAMPO Components + Page

**Files:**
- Create: `components/campo/CampoFilters.tsx`
- Create: `components/campo/CampoKpis.tsx`
- Create: `components/campo/CampoCharts.tsx`
- Create: `components/campo/CampoTable.tsx`
- Create: `components/campo/CampoForm.tsx`
- Create: `app/(dashboard)/dados/campo/page.tsx`

- [ ] **Step 1: Create components/campo/CampoFilters.tsx**

Pattern mirrors `IntegradoFilters` but with Campo's 6 text-input filters:
`produtor`, `local_beneficiamento`, `cooperado`, `propriedade`, `cultivar`, `talhao`.

```typescript
"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import type { CampoFilters } from "@/lib/supabase/queries/campo";

interface CampoFiltersProps {
  filters: CampoFilters;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
}

export function CampoFiltersBar({ filters, onChange, onClear }: CampoFiltersProps) {
  const f = (key: keyof CampoFilters, placeholder: string) => (
    <Input
      placeholder={placeholder}
      value={(filters[key] as string) ?? ""}
      onChange={(e) => onChange(key, e.target.value)}
      className="w-36 text-sm"
    />
  );

  return (
    <div className="bg-white rounded-xl border p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar..."
            value={filters.search ?? ""}
            onChange={(e) => onChange("search", e.target.value)}
            className="pl-9 w-56 text-sm"
          />
        </div>
        {f("produtor",             "Produtor")}
        {f("local_beneficiamento", "Local Benef.")}
        {f("cooperado",            "Cooperado")}
        {f("propriedade",          "Propriedade")}
        {f("cultivar",             "Cultivar")}
        {f("talhao",               "Talhão")}
        <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
          <X className="w-4 h-4 mr-1" /> Limpar
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create components/campo/CampoKpis.tsx**

```typescript
import { KpiCard } from "@/components/shared/KpiCard";
import { formatNumber } from "@/lib/utils";
import type { CampoKpis } from "@/types";

export function CampoKpisCards({ kpis }: { kpis: CampoKpis | null }) {
  if (!kpis) return null;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      <KpiCard label="Total Campos"           value={formatNumber(kpis.total_campos)} />
      <KpiCard label="Área Total (ha)"        value={formatNumber(kpis.area_total, 1)} />
      <KpiCard label="Área Colhida (ha)"      value={formatNumber(kpis.area_colhida, 1)} colorClass="border-yellow-500" />
      <KpiCard label="Volume Total (kg)"      value={formatNumber(kpis.volume_total_kg)} />
      <KpiCard label="Produtividade (sc/60kg)" value={formatNumber(kpis.produtividade_media, 1)} colorClass="border-blue-500" />
    </div>
  );
}
```

- [ ] **Step 3: Create components/campo/CampoCharts.tsx**

Pattern mirrors `IntegradoCharts`. Three charts:
- Barras: Área (ha) por Município (group `municipio`, sum `area_ha`)
- Barras horizontal: Produtividade por Cultivar (group `cultivar`, avg `produtividade_sc60kg`)
- Pizza: Distribuição por Situação (group `situacao`, count)

```typescript
"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import type { Campo } from "@/types";

const SITUACAO_COLORS = ["#15803d", "#eab308", "#3b82f6", "#9ca3af", "#f97316", "#ef4444"];

function groupBy<T>(arr: T[], key: keyof T) {
  return arr.reduce((acc, item) => {
    const k = String(item[key] ?? "N/I");
    acc[k] = [...(acc[k] ?? []), item];
    return acc;
  }, {} as Record<string, T[]>);
}

export function CampoCharts({ data }: { data: Campo[] }) {
  const byMunicipio = Object.entries(groupBy(data, "municipio"))
    .map(([m, rows]) => ({ municipio: m.slice(0, 12), area: rows.reduce((s, r) => s + (r.area_ha ?? 0), 0) }))
    .sort((a, b) => b.area - a.area).slice(0, 8);

  const byCultivar = Object.entries(groupBy(data, "cultivar"))
    .map(([c, rows]) => {
      const vals = rows.map((r) => r.produtividade_sc60kg ?? 0).filter((v) => v > 0);
      return { cultivar: c.slice(0, 12), prod: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0 };
    })
    .sort((a, b) => b.prod - a.prod).slice(0, 8);

  const bySituacao = Object.entries(groupBy(data, "situacao"))
    .map(([s, rows]) => ({ name: s, value: rows.length }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Área (ha) por Município</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byMunicipio}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis dataKey="municipio" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={(v: number) => v.toFixed(1) + " ha"} />
            <Bar dataKey="area" fill="#15803d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Produtividade por Cultivar</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byCultivar} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="cultivar" tick={{ fontSize: 10 }} width={80} />
            <Tooltip formatter={(v: number) => v.toFixed(1) + " sc/60kg"} />
            <Bar dataKey="prod" fill="#86efac" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Distribuição por Situação</p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={bySituacao} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}
              label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
              {bySituacao.map((_, i) => <Cell key={i} fill={SITUACAO_COLORS[i % SITUACAO_COLORS.length]} />)}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create components/campo/CampoTable.tsx**

```typescript
"use client";

import {
  useReactTable, getCoreRowModel, flexRender, type ColumnDef,
} from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pencil, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { DetailModal } from "@/components/shared/DetailModal";
import { formatNumber, formatDate } from "@/lib/utils";
import type { Campo } from "@/types";
import { useState } from "react";

function campoDetailFields(row: Campo) {
  return [
    { label: "Código Coop",            value: row.codigo_coop },
    { label: "Código Campo",           value: row.codigo_campo },
    { label: "RENASEM",                value: row.renasem },
    { label: "Produtor",               value: row.produtor },
    { label: "Local Beneficiamento",   value: row.local_beneficiamento },
    { label: "Safra",                  value: row.safra },
    { label: "Cooperado",              value: row.cooperado },
    { label: "CPF/CNPJ",              value: row.cpf_cnpj },
    { label: "Propriedade",            value: row.propriedade },
    { label: "Insc. Estadual",         value: row.inscricao_estadual },
    { label: "Talhão",                 value: row.talhao },
    { label: "Irrigação",              value: row.irrigacao },
    { label: "Município",              value: row.municipio },
    { label: "UF",                     value: row.uf },
    { label: "Responsável",            value: row.responsavel },
    { label: "Assistente",             value: row.assistente },
    { label: "Cultivar",               value: row.cultivar },
    { label: "Obtentor",               value: row.obtentor },
    { label: "Tecnologia",             value: row.tecnologia },
    { label: "Cat. Base",              value: row.cat_base },
    { label: "Cat. Inscrição",         value: row.cat_inscricao },
    { label: "Área (ha)",              value: formatNumber(row.area_ha, 2) },
    { label: "Estande (pl/m)",         value: formatNumber(row.estande) },
    { label: "Cultura Anterior",       value: row.cultura_anterior },
    { label: "Produtividade (sc/60kg)",value: formatNumber(row.produtividade_sc60kg, 1) },
    { label: "Volume (kg)",            value: formatNumber(row.volume_kg) },
    { label: "Ciclo",                  value: row.ciclo },
    { label: "Data Base",              value: formatDate(row.data_base) },
    { label: "Data Plantio Início",    value: formatDate(row.data_plantio_inicio) },
    { label: "Data Plantio Fim",       value: formatDate(row.data_plantio_fim) },
    { label: "Mês",                    value: row.mes },
    { label: "Semana Plantio",         value: row.semana_plantio },
    { label: "Latitude",               value: row.latitude != null ? String(row.latitude) : null },
    { label: "Longitude",              value: row.longitude != null ? String(row.longitude) : null },
    { label: "Prazo Inscrição",        value: formatDate(row.prazo_inscricao) },
    { label: "Prev. Florescimento",    value: formatDate(row.prev_florescimento) },
    { label: "Prev. Enchimento",       value: formatDate(row.prev_enchimento) },
    { label: "Estádio Fenológico",     value: row.estadio_fenologico },
    { label: "Prev. Colheita",         value: formatDate(row.prev_colheita) },
    { label: "Prev. Semana Colheita",  value: row.prev_semana_colheita },
    { label: "Situação",               value: row.situacao },
    { label: "Data Colheita",          value: formatDate(row.data_colheita) },
    { label: "Área Colhida (ha)",      value: formatNumber(row.area_colhida, 2) },
    { label: "Área Descartada (ha)",   value: formatNumber(row.area_descartada, 2) },
    { label: "Nota",                   value: row.nota },
    { label: "Motivo",                 value: row.motivo },
  ];
}

interface CampoTableProps {
  data: Campo[];
  count: number;
  page: number;
  pageSize: number;
  loading: boolean;
  isAdmin: boolean;
  onPageChange: (p: number) => void;
  onEdit: (row: Campo) => void;
}

export function CampoTable({ data, count, page, pageSize, loading, isAdmin, onPageChange, onEdit }: CampoTableProps) {
  const [detail, setDetail] = useState<Campo | null>(null);
  const totalPages = Math.ceil(count / pageSize);

  const columns: ColumnDef<Campo>[] = [
    { accessorKey: "produtor",            header: "Produtor" },
    { accessorKey: "cooperado",           header: "Cooperado" },
    { accessorKey: "cultivar",            header: "Cultivar" },
    { accessorKey: "municipio",           header: "Município" },
    { accessorKey: "uf",                  header: "UF" },
    {
      accessorKey: "area_ha",
      header: "Área (ha)",
      cell: ({ row }) => formatNumber(row.original.area_ha, 1),
    },
    { accessorKey: "situacao",            header: "Situação" },
    {
      accessorKey: "produtividade_sc60kg",
      header: "Produtividade",
      cell: ({ row }) => formatNumber(row.original.produtividade_sc60kg, 1),
    },
    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setDetail(row.original)}>
            <Eye className="w-4 h-4" />
          </Button>
          {isAdmin && (
            <Button variant="ghost" size="sm" onClick={() => onEdit(row.original)}>
              <Pencil className="w-4 h-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel(), manualPagination: true, pageCount: totalPages });

  if (loading) return <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>;
  if (!data.length) return <div className="text-center py-12 text-gray-400">Nenhum registro encontrado</div>;

  return (
    <>
      <div className="space-y-3">
        <div className="rounded-lg border bg-white overflow-hidden">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="bg-green-agro-50">
                  {hg.headers.map((h) => (
                    <TableHead key={h.id} className="text-green-agro-700 font-semibold text-xs uppercase">
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-green-agro-50/50">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-gray-500">{count} registros — Página {page} de {totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft className="w-4 h-4" /></Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}><ChevronRight className="w-4 h-4" /></Button>
          </div>
        </div>
      </div>

      {detail && (
        <DetailModal
          open={!!detail}
          onClose={() => setDetail(null)}
          title={`Detalhes — ${detail.produtor ?? ""}`}
          fields={campoDetailFields(detail)}
        />
      )}
    </>
  );
}
```

- [ ] **Step 5: Create components/campo/CampoForm.tsx**

```typescript
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Campo } from "@/types";

const schema = z.object({
  produtor:             z.string().min(1, "Obrigatório"),
  cooperado:            z.string().optional().nullable(),
  cultivar:             z.string().optional().nullable(),
  municipio:            z.string().optional().nullable(),
  uf:                   z.string().max(2).optional().nullable(),
  area_ha:              z.coerce.number().optional().nullable(),
  situacao:             z.string().optional().nullable(),
  talhao:               z.string().optional().nullable(),
  safra:                z.string().optional().nullable(),
  local_beneficiamento: z.string().optional().nullable(),
  propriedade:          z.string().optional().nullable(),
  produtividade_sc60kg: z.coerce.number().optional().nullable(),
  volume_kg:            z.coerce.number().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface CampoFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: Campo | null;
}

export function CampoForm({ open, onClose, onSaved, initial }: CampoFormProps) {
  const isEdit = !!initial;
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema), defaultValues: initial ?? {} });

  async function onSubmit(values: FormData) {
    const method = isEdit ? "PUT" : "POST";
    const body = isEdit ? { ...values, id: initial!.id } : values;
    const res = await fetch("/api/campo", {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    if (!res.ok) { const e = await res.json(); toast.error(e.error ?? "Erro"); return; }
    toast.success(isEdit ? "Campo atualizado" : "Campo criado");
    reset(); onClose(); onSaved();
  }

  const tf = (name: keyof FormData, label: string) => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} {...register(name)} />
      {errors[name] && <p className="text-xs text-red-500">{errors[name]?.message as string}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Campo" : "Novo Campo"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-3">
          {tf("produtor",             "Produtor *")}
          {tf("cooperado",            "Cooperado")}
          {tf("cultivar",             "Cultivar")}
          {tf("municipio",            "Município")}
          {tf("uf",                   "UF")}
          {tf("area_ha",              "Área (ha)")}
          {tf("situacao",             "Situação")}
          {tf("talhao",               "Talhão")}
          {tf("safra",                "Safra")}
          {tf("local_beneficiamento", "Local Beneficiamento")}
          {tf("propriedade",          "Propriedade")}
          {tf("produtividade_sc60kg", "Produtividade (sc/60kg)")}
          {tf("volume_kg",            "Volume (kg)")}

          <DialogFooter className="col-span-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="bg-green-agro-700 hover:bg-green-agro-900" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 6: Create app/(dashboard)/dados/campo/page.tsx**

Pattern mirrors `IntegradoPage`:
- `CampoFiltersBar` instead of `IntegradoFilters`
- `CampoKpisCards`
- `CampoCharts`
- `CampoTable`
- `CampoForm`

```typescript
"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { CampoFiltersBar } from "@/components/campo/CampoFilters";
import { CampoKpisCards } from "@/components/campo/CampoKpis";
import { CampoCharts } from "@/components/campo/CampoCharts";
import { CampoTable } from "@/components/campo/CampoTable";
import { CampoForm } from "@/components/campo/CampoForm";
import { ExportButton } from "@/components/shared/ExportButton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCampo } from "@/hooks/useCampo";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import type { Campo } from "@/types";

const INIT = { search: "", produtor: "", local_beneficiamento: "", cooperado: "", propriedade: "", cultivar: "", talhao: "" };

export default function CampoPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(INIT);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 300);

  const { data, count, kpis, loading, reload } = useCampo({ ...filters, search: debouncedSearch, page, pageSize: 20 });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Campo | null>(null);

  function setFilter(key: string, value: string) { setFilters((f) => ({ ...f, [key]: value })); setPage(1); }
  function clearFilters() { setFilters(INIT); setPage(1); }

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Campo" />
      <div className="flex-1 p-6 space-y-5">
        <CampoFiltersBar filters={filters} onChange={setFilter} onClear={clearFilters} />
        <CampoKpisCards kpis={kpis} />
        {!loading && data.length > 0 && <CampoCharts data={data} />}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{count} registros</p>
          <div className="flex gap-2">
            <ExportButton getData={() => data as unknown as Record<string, unknown>[]} filename="campo" />
            {isAdmin && (
              <Button size="sm" className="bg-green-agro-700 hover:bg-green-agro-900"
                onClick={() => { setEditing(null); setFormOpen(true); }}>
                <Plus className="w-4 h-4 mr-1" /> Novo Campo
              </Button>
            )}
          </div>
        </div>
        <CampoTable
          data={data} count={count} page={page} pageSize={20} loading={loading} isAdmin={isAdmin}
          onPageChange={setPage}
          onEdit={(row) => { setEditing(row); setFormOpen(true); }}
        />
      </div>
      <CampoForm open={formOpen} onClose={() => setFormOpen(false)} onSaved={reload} initial={editing} />
    </div>
  );
}
```

- [ ] **Step 7: Verify CAMPO page**

Visit `/dados/campo` — 6 filter inputs, 5 KPI cards, 3 charts, 8-column table with "Ver Detalhes" modal showing all ~47 fields.

- [ ] **Step 8: Commit**

```bash
git add components/campo/ app/(dashboard)/dados/campo/
git commit -m "feat: complete CAMPO module with filters, KPIs, charts, table, form"
```

---

## Task 18: USUÁRIOS API Route + Components + Page

**Files:**
- Create: `app/api/usuarios/route.ts`
- Create: `components/usuarios/UsuariosTable.tsx`
- Create: `components/usuarios/UsuarioForm.tsx`
- Create: `app/(dashboard)/usuarios/page.tsx`

- [ ] **Step 1: Create app/api/usuarios/route.ts**

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  const role = user?.app_metadata?.role;
  if (role !== "admin") throw new Error("Acesso negado");
  return user;
}

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: { users }, error } = await admin.auth.admin.listUsers();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const mapped = users.map((u) => ({
    id:         u.id,
    email:      u.email ?? "",
    nome:       (u.user_metadata?.nome as string) ?? "",
    role:       (u.app_metadata?.role as string) ?? "visualizador",
    created_at: u.created_at,
  }));

  return NextResponse.json(mapped);
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { email, password, nome, role } = await req.json();
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    user_metadata:  { nome },
    app_metadata:   { role },
    email_confirm:  true,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data.user, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const { id, nome, role } = await req.json();
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.updateUserById(id, {
    user_metadata: { nome },
    app_metadata:  { role },
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data.user);
}
```

- [ ] **Step 2: Create components/usuarios/UsuariosTable.tsx**

```typescript
"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { AppUser } from "@/types";

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  admin:        { label: "Administrador", color: "bg-green-100 text-green-700" },
  operador:     { label: "Operador",      color: "bg-blue-100 text-blue-700" },
  visualizador: { label: "Visualizador",  color: "bg-gray-100 text-gray-700" },
};

interface UsuariosTableProps {
  users: AppUser[];
  loading: boolean;
  onEdit: (u: AppUser) => void;
}

export function UsuariosTable({ users, loading, onEdit }: UsuariosTableProps) {
  if (loading) return <p className="text-sm text-gray-500 py-8 text-center">Carregando...</p>;
  if (!users.length) return <p className="text-sm text-gray-400 py-8 text-center">Nenhum usuário encontrado</p>;

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-green-agro-50">
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">Nome</TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">E-mail</TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">Perfil</TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">Criado em</TableHead>
            <TableHead className="text-green-agro-700 font-semibold text-xs uppercase">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => {
            const rl = ROLE_LABELS[u.role] ?? { label: u.role, color: "" };
            return (
              <TableRow key={u.id} className="hover:bg-green-agro-50/50">
                <TableCell className="font-medium text-sm">{u.nome || "—"}</TableCell>
                <TableCell className="text-sm">{u.email}</TableCell>
                <TableCell>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rl.color}`}>
                    {rl.label}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-gray-500">{formatDate(u.created_at)}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" onClick={() => onEdit(u)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
```

- [ ] **Step 3: Create components/usuarios/UsuarioForm.tsx**

```typescript
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { AppUser } from "@/types";

const createSchema = z.object({
  nome:     z.string().min(1, "Nome obrigatório"),
  email:    z.string().email("E-mail inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
  role:     z.enum(["admin", "operador", "visualizador"]),
});

const editSchema = z.object({
  nome: z.string().min(1, "Nome obrigatório"),
  role: z.enum(["admin", "operador", "visualizador"]),
});

interface UsuarioFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: AppUser | null;
}

export function UsuarioForm({ open, onClose, onSaved, initial }: UsuarioFormProps) {
  const isEdit = !!initial;
  const schema = isEdit ? editSchema : createSchema;

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: initial ? { nome: initial.nome, role: initial.role } : {} });

  async function onSubmit(values: Record<string, string>) {
    const url = "/api/usuarios";
    const body = isEdit ? { id: initial!.id, ...values } : values;
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });

    if (!res.ok) { const e = await res.json(); toast.error(e.error ?? "Erro"); return; }
    toast.success(isEdit ? "Usuário atualizado" : "Usuário criado");
    reset(); onClose(); onSaved();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-green-agro-700">
            {isEdit ? "Editar Usuário" : "Novo Usuário"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit as never)} className="space-y-3">
          <div className="space-y-1">
            <Label>Nome</Label>
            <Input {...register("nome")} />
            {errors.nome && <p className="text-xs text-red-500">{errors.nome.message as string}</p>}
          </div>

          {!isEdit && (
            <>
              <div className="space-y-1">
                <Label>E-mail</Label>
                <Input type="email" {...register("email")} />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message as string}</p>}
              </div>
              <div className="space-y-1">
                <Label>Senha</Label>
                <Input type="password" {...register("password")} />
                {errors.password && <p className="text-xs text-red-500">{errors.password.message as string}</p>}
              </div>
            </>
          )}

          <div className="space-y-1">
            <Label>Perfil</Label>
            <Select value={watch("role") ?? ""} onValueChange={(v) => setValue("role", v as never)}>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Administrador</SelectItem>
                <SelectItem value="operador">Operador</SelectItem>
                <SelectItem value="visualizador">Visualizador</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="bg-green-agro-700 hover:bg-green-agro-900" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 4: Create app/(dashboard)/usuarios/page.tsx**

```typescript
"use client";

import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { UsuariosTable } from "@/components/usuarios/UsuariosTable";
import { UsuarioForm } from "@/components/usuarios/UsuarioForm";
import { ExportButton } from "@/components/shared/ExportButton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import type { AppUser } from "@/types";

export default function UsuariosPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) router.replace("/dados/integrado");
  }, [authLoading, isAdmin, router]);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/usuarios");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  if (authLoading || !isAdmin) return null;

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Usuários" />
      <div className="flex-1 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">{users.length} usuários</p>
          <div className="flex gap-2">
            <ExportButton
              getData={() => users as unknown as Record<string, unknown>[]}
              filename="usuarios"
            />
            <Button
              size="sm"
              className="bg-green-agro-700 hover:bg-green-agro-900"
              onClick={() => { setEditing(null); setFormOpen(true); }}
            >
              <Plus className="w-4 h-4 mr-1" /> Novo Usuário
            </Button>
          </div>
        </div>

        <UsuariosTable
          users={users}
          loading={loading}
          onEdit={(u) => { setEditing(u); setFormOpen(true); }}
        />
      </div>

      <UsuarioForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        initial={editing}
      />
    </div>
  );
}
```

- [ ] **Step 5: Verify USUÁRIOS page**

Login as admin → navigate to Usuários → list loads, "Novo Usuário" button visible.
Login as operador → navigated away from /usuarios automatically.

- [ ] **Step 6: Commit**

```bash
git add app/api/usuarios/ components/usuarios/ app/(dashboard)/usuarios/
git commit -m "feat: complete USUÁRIOS module with admin-only API and UI"
```

---

## Task 19: Scripts

**Files:**
- Create: `scripts/create-admin.mjs`
- Create: `scripts/import-excel.mjs`

- [ ] **Step 1: Create scripts/create-admin.mjs**

```javascript
// scripts/create-admin.mjs
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/create-admin.mjs
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const email    = process.env.ADMIN_EMAIL    ?? "admin@boasafra.com";
const password = process.env.ADMIN_PASSWORD ?? "admin123";
const nome     = process.env.ADMIN_NOME     ?? "Administrador";

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  user_metadata: { nome },
  app_metadata:  { role: "admin" },
  email_confirm: true,
});

if (error) {
  console.error("Erro ao criar admin:", error.message);
  process.exit(1);
}

console.log("Admin criado com sucesso:", data.user.email);
```

- [ ] **Step 2: Create scripts/import-excel.mjs**

```javascript
// scripts/import-excel.mjs
// Usage: node scripts/import-excel.mjs <path-to-excel.xlsx>
import { createClient } from "@supabase/supabase-js";
import * as XLSX from "xlsx";
import { readFileSync } from "fs";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const filePath = process.argv[2];
if (!filePath) { console.error("Usage: node scripts/import-excel.mjs <file.xlsx>"); process.exit(1); }

const wb = XLSX.read(readFileSync(filePath));
console.log("Abas disponíveis:", wb.SheetNames);

// ── CADASTRO ──────────────────────────────────────────────
const wsCadastro = wb.Sheets["CADASTRO"] ?? wb.Sheets[wb.SheetNames[0]];
const cadastroRows = XLSX.utils.sheet_to_json(wsCadastro);

const cadastroMapped = cadastroRows.map((r) => ({
  nome:               r["NOME"] ?? r["Nome"] ?? null,
  cpf_cnpj:           r["CPF/CNPJ"] ?? null,
  cidade:             r["CIDADE"] ?? r["Cidade"] ?? null,
  uf:                 r["UF"] ?? null,
  regiao:             r["REGIÃO"] ?? r["REGIAO"] ?? null,
  rua:                r["RUA"] ?? null,
  bairro:             r["BAIRRO"] ?? null,
  codigo_postal:      r["CEP"] ?? null,
  inscricao_estadual: r["INSCRIÇÃO ESTADUAL"] ?? null,
})).filter((r) => r.nome);

const { error: cadErr } = await supabase.from("cadastro").upsert(cadastroMapped, { onConflict: "cpf_cnpj" });
if (cadErr) console.error("Erro CADASTRO:", cadErr.message);
else console.log(`CADASTRO: ${cadastroMapped.length} linhas importadas`);

// ── INTEGRADO ─────────────────────────────────────────────
const wsIntegrado = wb.Sheets["INTEGRADO"] ?? wb.Sheets[wb.SheetNames[1]];
if (wsIntegrado) {
  const integradoRows = XLSX.utils.sheet_to_json(wsIntegrado);
  const integradoMapped = integradoRows.map((r) => ({
    nome_produtor:        r["NOME PRODUTOR"] ?? r["PRODUTOR"] ?? null,
    safra:                r["SAFRA"] ?? null,
    uf:                   r["UF"] ?? null,
    municipio:            r["MUNICÍPIO"] ?? r["MUNICIPIO"] ?? null,
    cultivar:             r["CULTIVAR"] ?? null,
    area_ha:              Number(r["ÁREA (HA)"] ?? r["AREA HA"] ?? 0) || null,
    status_plantio:       r["STATUS PLANTIO"] ?? r["STATUS"] ?? null,
    tipo_campo:           r["TIPO CAMPO"] ?? null,
    tipo_contrato:        r["TIPO CONTRATO"] ?? null,
    responsavel:          r["RESPONSÁVEL"] ?? r["RESPONSAVEL"] ?? null,
    assistente:           r["ASSISTENTE"] ?? null,
    valor_total:          Number(r["VALOR TOTAL"] ?? 0) || null,
    volume_bag:           Number(r["VOLUME (BAG)"] ?? r["VOLUME BAG"] ?? 0) || null,
  })).filter((r) => r.nome_produtor);

  const { error: intErr } = await supabase.from("integrado").upsert(integradoMapped);
  if (intErr) console.error("Erro INTEGRADO:", intErr.message);
  else console.log(`INTEGRADO: ${integradoMapped.length} linhas importadas`);
}

// ── CAMPO ─────────────────────────────────────────────────
const wsCampo = wb.Sheets["CAMPO"] ?? wb.Sheets[wb.SheetNames[2]];
if (wsCampo) {
  const campoRows = XLSX.utils.sheet_to_json(wsCampo);
  const campoMapped = campoRows.map((r) => ({
    produtor:              r["PRODUTOR"] ?? null,
    cooperado:             r["COOPERADO"] ?? null,
    cultivar:              r["CULTIVAR"] ?? null,
    municipio:             r["MUNICÍPIO"] ?? r["MUNICIPIO"] ?? null,
    uf:                    r["UF"] ?? null,
    area_ha:               Number(r["ÁREA (HA)"] ?? r["AREA HA"] ?? 0) || null,
    situacao:              r["SITUAÇÃO"] ?? r["SITUACAO"] ?? null,
    produtividade_sc60kg:  Number(r["PRODUTIVIDADE (SC 60KG)"] ?? 0) || null,
    talhao:                r["TALHÃO"] ?? r["TALHAO"] ?? null,
    safra:                 r["SAFRA"] ?? null,
    local_beneficiamento:  r["LOCAL DE BENEFICIAMENTO"] ?? null,
    propriedade:           r["PROPRIEDADE"] ?? null,
    codigo_coop:           r["CÓDIGO COOP"] ?? null,
    codigo_campo:          r["CÓDIGO CAMPO"] ?? null,
    renasem:               r["RENASEM"] ?? null,
    cpf_cnpj:              r["CPF/CNPJ"] ?? null,
    responsavel:           r["RESPONSAVEL"] ?? r["RESPONSÁVEL"] ?? null,
    volume_kg:             Number(r["VOLUME (KG)"] ?? 0) || null,
    area_colhida:          Number(r["ÁREA COLHIDA"] ?? 0) || null,
    nota:                  r["NOTA"] ? String(r["NOTA"]) : null,
    motivo:                r["MOTIVO"] ?? null,
  })).filter((r) => r.produtor);

  const { error: campErr } = await supabase.from("campos").upsert(campoMapped);
  if (campErr) console.error("Erro CAMPO:", campErr.message);
  else console.log(`CAMPO: ${campoMapped.length} linhas importadas`);
}

console.log("Importação concluída.");
```

- [ ] **Step 3: Verify create-admin script**

```bash
node scripts/create-admin.mjs
# Expected: "Admin criado com sucesso: admin@boasafra.com"
```

- [ ] **Step 4: Verify import script (with real Excel file)**

```bash
node scripts/import-excel.mjs "c:/Users/alexandro.kozie/Desktop/APP - BOA SAFRA/BANCO DE DADOS/seu-arquivo.xlsx"
# Expected: each tab reports X linhas importadas
```

- [ ] **Step 5: Commit**

```bash
git add scripts/
git commit -m "feat: add create-admin and import-excel scripts"
```

---

## Task 20: Final Polish + Env Example

**Files:**
- Verify: `.env.local.example`
- Verify: all imports resolve correctly

- [ ] **Step 1: Run build check**

```bash
npm run build
# Expected: no TypeScript errors, build succeeds
```

- [ ] **Step 2: Fix any TypeScript errors**

Common issues:
- Missing `"use client"` on components using hooks
- Import path typos
- Missing `pageSize` in hook calls

- [ ] **Step 3: Run dev and do full flow test**

```bash
npm run dev
```

Test checklist:
- [ ] Login with wrong password → toast error
- [ ] Login with correct password → redirect to /dados/integrado
- [ ] INTEGRADO page: filters work, KPIs show, charts render, "Ver Detalhes" shows all fields
- [ ] CAMPO page: 6 filters work, KPIs show, charts render, "Ver Detalhes" shows all fields
- [ ] CADASTRO page: search, import Excel, "Novo Cadastro" creates record
- [ ] USUÁRIOS page (admin): create user, edit role works
- [ ] USUÁRIOS page (non-admin): redirected away
- [ ] Export Excel on each page downloads a .xlsx file
- [ ] Logout redirects to /login

- [ ] **Step 4: Final commit**

```bash
git add .
git commit -m "feat: Boa Safra SaaS — complete implementation"
```

---

## Summary: Execution Order

| Task | What | Depends on |
|------|------|------------|
| 1 | Init project | — |
| 2 | Tailwind theme | 1 |
| 3 | Types | — |
| 4 | DB Schema (Supabase) | — |
| 5 | Supabase clients + utils | 1 |
| 6 | Middleware + root layout | 5 |
| 7 | Login page | 6 |
| 8 | useAuth hook | 5 |
| 9 | Dashboard layout | 8 |
| 10 | Shared components | 2, 9 |
| 11 | Cadastro queries + hook | 5, 3 |
| 12 | Cadastro API routes | 5 |
| 13 | Cadastro page + components | 10, 11, 12 |
| 14 | Integrado queries + hook + API | 5, 3 |
| 15 | Integrado page + components | 10, 14 |
| 16 | Campo queries + hook + API | 5, 3 |
| 17 | Campo page + components | 10, 16 |
| 18 | Usuários API + components + page | 5, 10 |
| 19 | Scripts | 5 |
| 20 | Final build + E2E test | all |
