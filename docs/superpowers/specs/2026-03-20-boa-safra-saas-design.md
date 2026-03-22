# Boa Safra Sementes — SaaS Web App (APP 2)

**Data:** 2026-03-20
**Status:** Aprovado pelo usuário, revisado pelo spec-reviewer
**Projeto:** Reconstrução completa do sistema SaaS em `APP 2/`, substituindo o `APP/` anterior.

---

## 1. Objetivo

Sistema web SaaS para gestão da produção de sementes da Boa Safra, baseado em três módulos de dados (CADASTRO, INTEGRADO, CAMPO) com autenticação, controle de permissões por perfil, dashboards analíticos com gráficos e filtros avançados, e exportação para Excel.

---

## 2. Stack Técnica

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Estilização | Tailwind CSS com tema Green Agro customizado |
| Componentes | shadcn/ui (Radix UI) |
| Banco de dados | Supabase (PostgreSQL) |
| Autenticação | Supabase Auth (JWT) |
| Gráficos | Recharts (barras + pizza) |
| Exportação Excel | SheetJS (xlsx) |
| Formulários | React Hook Form + Zod |
| Tabelas | TanStack Table v8 (server-side pagination) |

---

## 3. Tema Visual: Green Agro

Identidade visual ligada à agricultura e à marca Boa Safra:

- **Cor primária:** Verde escuro (`#15803d` / green-700)
- **Cor de acento:** Verde claro (`#86efac` / green-300)
- **Fundo geral:** `#f0fdf4` (green-50)
- **Sidebar:** Fundo branco com borda verde esquerda nos itens ativos
- **Cards KPI:** Branco com borda verde superior, gradiente sutil green-50
- **Alertas de status:** amarelo (colhendo), azul (cultivando), verde (colhido), cinza (aguardando)
- **Tipografia:** Inter/Geist Sans, labels em verde escuro

---

## 4. Estrutura de Pastas

```
APP 2/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx              # layout sem sidebar
│   │   └── login/page.tsx          # página de login
│   ├── (dashboard)/
│   │   ├── layout.tsx              # sidebar + header + auth guard
│   │   ├── dados/
│   │   │   ├── cadastro/page.tsx
│   │   │   ├── integrado/page.tsx
│   │   │   └── campo/page.tsx
│   │   └── usuarios/page.tsx
│   ├── api/
│   │   ├── cadastro/
│   │   │   ├── route.ts            # GET (list), POST (create), PUT (update)
│   │   │   └── import/route.ts     # POST (upload xlsx → upsert via service role)
│   │   ├── integrado/route.ts      # GET, POST, PUT
│   │   ├── campo/route.ts          # GET, POST, PUT
│   │   └── usuarios/
│   │       └── route.ts            # GET (list), POST (create), PATCH (update role/nome)
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── layout/
│   │   ├── AppSidebar.tsx
│   │   └── AppHeader.tsx
│   ├── ui/                         # shadcn/ui components
│   ├── shared/
│   │   ├── KpiCard.tsx             # card reutilizável de KPI
│   │   ├── ExportButton.tsx        # botão exportar Excel
│   │   ├── FilterBar.tsx           # barra de filtros reutilizável
│   │   └── DetailModal.tsx         # modal "Ver Detalhes"
│   ├── cadastro/
│   │   ├── CadastroTable.tsx
│   │   ├── CadastroForm.tsx        # criar/editar (admin only)
│   │   └── CadastroImport.tsx      # upload .xlsx (admin only)
│   ├── integrado/
│   │   ├── IntegradoTable.tsx
│   │   ├── IntegradoFilters.tsx
│   │   ├── IntegradoKpis.tsx
│   │   ├── IntegradoCharts.tsx     # barras + pizza
│   │   └── IntegradoForm.tsx       # criar/editar (admin only)
│   └── campo/
│       ├── CampoTable.tsx
│       ├── CampoFilters.tsx
│       ├── CampoKpis.tsx
│       ├── CampoCharts.tsx         # barras + pizza
│       └── CampoForm.tsx           # criar/editar (admin only)
├── services/
│   └── exportExcel.ts              # função reutilizável exportação
├── hooks/
│   ├── useAuth.ts
│   ├── useCadastro.ts
│   ├── useIntegrado.ts
│   └── useCampo.ts
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # browser client
│   │   ├── server.ts               # server client (SSR)
│   │   ├── admin.ts                # service role client (API routes e scripts APENAS)
│   │   └── queries/
│   │       ├── cadastro.ts
│   │       ├── integrado.ts
│   │       └── campo.ts
│   └── utils/index.ts
├── types/index.ts
├── middleware.ts                   # proteção de rotas via @supabase/ssr
├── .env.local.example              # template de variáveis de ambiente
├── supabase-schema.sql
└── scripts/
    ├── import-excel.mjs            # importar Excel → Supabase (usa service role)
    └── create-admin.mjs            # criar usuário admin (usa service role)
```

---

## 5. Autenticação e Permissões

### Fluxo de autenticação
1. Usuário acessa qualquer rota → `middleware.ts` verifica sessão via `@supabase/ssr`
2. Sem sessão → redireciona para `/login`
3. Login com email + senha via `supabase.auth.signInWithPassword()`
4. JWT armazenado em cookie (gerenciado pelo `@supabase/ssr`)
5. `middleware.ts` chama `supabase.auth.getSession()` e renova o cookie em cada request
6. Logout via `supabase.auth.signOut()` + redirect para `/login`

### Perfis de usuário
Os perfis são armazenados em **`app_metadata.role`** (não `user_metadata`).
`app_metadata` é somente-escrita pelo service role key — o usuário não pode alterar sua própria role via `supabase.auth.updateUser()`.
Atribuição de role é feita exclusivamente via Admin API (service role key) em `/api/usuarios` e nos scripts.

| Perfil | Código |
|---|---|
| Administrador | `admin` |
| Operador | `operador` |
| Visualizador | `visualizador` |

### Leitura da role no RLS
```sql
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role'),
    'visualizador'
  );
$$ LANGUAGE sql SECURITY DEFINER;
```

### Matriz de permissões

| Funcionalidade | admin | operador | visualizador |
|---|---|---|---|
| CADASTRO — Ver | ✅ | ✅ | ✅ |
| CADASTRO — Criar/Editar | ✅ | ❌ | ❌ |
| INTEGRADO — Ver | ✅ | ✅ | ✅ |
| INTEGRADO — Criar/Editar | ✅ | ❌ | ❌ |
| CAMPO — Ver | ✅ | ✅ | ✅ |
| CAMPO — Criar/Editar | ✅ | ❌ | ❌ |
| USUÁRIOS — Acessar | ✅ | ❌ | ❌ |
| USUÁRIOS — Criar/Editar | ✅ | ❌ | ❌ |
| Exportar Excel (todas as páginas) | ✅ | ✅ | ✅ |

Botões "Novo" e "Editar" são renderizados condicionalmente com base no perfil. A sidebar oculta o item USUÁRIOS para não-admins. A verificação de role é feita **server-side** nas API routes — a UI é apenas uma camada adicional.

---

## 6. Banco de Dados (Supabase)

### Tabelas
- `cadastro` — produtores/parceiros (tabela mãe)
- `integrado` — contratos integrados por safra (referencia cadastro por FK)
- `campos` — talhões/campos de produção (referencia integrado por FK)
- `auth.users` — usuários (gerenciado pelo Supabase Auth)

### Relações
- `integrado.cadastro_id` → `cadastro.id` (FK — ON DELETE SET NULL)
- `campos.integrado_id` → `integrado.id` (FK — ON DELETE SET NULL)
- Os campos `nome_produtor` e `produtor` são mantidos como texto para exibição, mas a FK é a fonte de verdade para integridade referencial

> **Nota:** O schema existente no `APP/` usa join por string (`nome_produtor`). O APP 2 adiciona a FK `cadastro_id` na tabela `integrado`. O script de importação do Excel deve resolver o `cadastro_id` pelo nome durante a importação.

### RLS (Row Level Security)
Permissões reais aplicadas no banco — a UI não é a única barreira:

- **SELECT:** todos os usuários autenticados
- **INSERT/UPDATE:** apenas `admin` (operador é somente leitura por design)
- **DELETE:** fora de escopo — não há botão de exclusão na UI nem política de DELETE ativada nas tabelas de dados

```sql
-- SELECT: todos autenticados
CREATE POLICY "leitura_autenticados" ON cadastro FOR SELECT TO authenticated USING (true);
CREATE POLICY "leitura_autenticados" ON integrado FOR SELECT TO authenticated USING (true);
CREATE POLICY "leitura_autenticados" ON campos FOR SELECT TO authenticated USING (true);

-- INSERT/UPDATE: apenas admin
CREATE POLICY "escrita_admin" ON cadastro FOR INSERT TO authenticated
  WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "escrita_admin" ON integrado FOR INSERT TO authenticated
  WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "escrita_admin" ON campos FOR INSERT TO authenticated
  WITH CHECK (get_user_role() = 'admin');

CREATE POLICY "edicao_admin" ON cadastro FOR UPDATE TO authenticated
  USING (get_user_role() = 'admin');
CREATE POLICY "edicao_admin" ON integrado FOR UPDATE TO authenticated
  USING (get_user_role() = 'admin');
CREATE POLICY "edicao_admin" ON campos FOR UPDATE TO authenticated
  USING (get_user_role() = 'admin');
-- DELETE: sem política ativa (bloqueado por padrão pelo RLS)
```

---

## 7. Páginas

### 7.1 Login (`/login`)
- Logo Boa Safra + título do sistema
- Campos: Email, Senha
- Botão "Entrar" com estado de loading (spinner)
- Toast de erro em credenciais inválidas
- Sem opção de cadastro público (usuários criados apenas pelo admin)

### 7.2 CADASTRO (`/dados/cadastro`)

**Tabela (todas as roles) — server-side pagination:**
- Colunas: Nome, CPF/CNPJ, Cidade, UF, Região, Inscrição Estadual, Ações
- Busca por nome ou CPF/CNPJ
- Paginação server-side (Supabase `.range()` + TanStack Table manual mode)

**Admin only:**
- Botão "Novo Cadastro" → modal com formulário:
  - Nome (obrigatório), CPF/CNPJ unificado, Código Postal, Região, Rua, Cidade, Bairro, Inscrição Estadual
- Botão "Editar" em cada linha → mesmo formulário pré-preenchido
- Botão "Importar Excel" → upload `.xlsx` (ver Seção 9)

**Todos:**
- Botão "Exportar Excel" → exporta dados visíveis (respeitando busca ativa)

### 7.3 INTEGRADO (`/dados/integrado`)

**Filtros (barra superior):**
Safra | UF | Município | Responsável | Cultivar | Status Plantio | Tipo Campo | Tipo Contrato

**KPIs (cards):**
Total de Contratos | Área Total (ha) | Cultivando | Colhendo | Colhido | Finalizado | Aguardando | Volume Total (bags) | Valor Total (R$)

**Gráficos:**
- Barras: Área (ha) por UF
- Barras: Volume (bags) por Cultivar
- Pizza: distribuição por Status Plantio

**Tabela (8 colunas) — server-side pagination:**
Nome Produtor | Safra | UF | Município | Cultivar | Área (ha) | Status Plantio | Valor Total

**"Ver Detalhes"** → modal com todos os campos:
Cod. Fornecedor, Código, Código Coop, RENASEM, ART, Nome Produtor, Tipo Contrato, Local Beneficiamento, Safra, Insc. Estadual, Integrado, Propriedade, Município, UF, Cod. Responsável, Responsável, Assistente, Cultivar, Obtentor, Tecnologia, Área (ha), Meta (ha), Área Plantada (ha), Diferença, Yield, Toneladas, Status Plantio, Tipo Campo, Produtividade Est. (ton), Status Pedido, Nº Pedido, Nº Contrato, Cultivar UF, Pop. Recomendada, Pop. Plantada, Volume Calculado (bag), Volume (bag), Volume Diferença (bag), Tratamento, Valor Total, Valor/ha, Obs.

**Admin only:** Botão "Novo Integrado" + "Editar" em cada linha

**Todos:** Botão "Exportar Excel" (respeita filtros ativos)

### 7.4 CAMPO (`/dados/campo`)

**Filtros (barra superior):**
Produtor | Local Beneficiamento | Cooperado | Propriedade | Cultivar | Talhão

**KPIs (cards):**
Total de Campos | Área Total (ha) | Área Colhida (ha) | Volume Total (kg) | Produtividade Média (sc/60kg)

**Gráficos:**
- Barras: Área (ha) por Município
- Barras: Produtividade por Cultivar
- Pizza: distribuição por Situação

**Tabela (8 colunas) — server-side pagination:**
Produtor | Cooperado | Cultivar | Município | UF | Área (ha) | Situação | Produtividade (sc/60kg)

**"Ver Detalhes"** → modal com todos os campos do CSV:
Código Coop, Código Campo, RENASEM, Produtor, Local Beneficiamento, Safra, Cooperado, CPF/CNPJ, Propriedade, Insc. Estadual, Talhão, Irrigação, Município, UF, Responsável, Assistente, Cultivar, Obtentor, Tecnologia, Cat. Base, Cat. Inscrição, Área (ha), Estande (pl/m), Cultura Anterior, Produtividade (sc/60kg), Volume (kg), Ciclo, Data Base, Data Plantio Início, Data Plantio Fim, Mês, Semana Plantio, Latitude, Longitude, Prazo Inscrição, Prev. Florescimento, Prev. Enchimento, Estádio Fenológico, Prev. Colheita, Prev. Semana Colheita, Situação, Data Colheita, Área Colhida, Área Descartada, Nota, Motivo.

**Admin only:** Botão "Novo Campo" + "Editar" em cada linha

**Todos:** Botão "Exportar Excel" (respeita filtros ativos)

### 7.5 USUÁRIOS (`/usuarios`) — apenas admin

**Tabela:**
Nome | Email | Perfil | Criado em | Ações

**Funcionalidades:**
- Criar usuário → modal (Nome, Email, Senha, Perfil: admin/operador/visualizador)
- Editar usuário → modal (Nome, Perfil — troca de senha via reset de email, não inline)
- Listar todos os usuários (via `/api/usuarios` GET com service role key)
- Exportar Excel

**API Route `/api/usuarios` (server-side):**
- Verifica server-side que o caller é `admin` antes de executar qualquer operação
- `GET` → `supabase.auth.admin.listUsers()`
- `POST` → `supabase.auth.admin.createUser({ email, password, user_metadata: { nome }, app_metadata: { role } })`
- `PATCH` → `supabase.auth.admin.updateUserById(id, { app_metadata: { role }, user_metadata: { nome } })`
- Usa `SUPABASE_SERVICE_ROLE_KEY` exclusivamente server-side

---

## 8. Exportação Excel

Função reutilizável em `services/exportExcel.ts`:

```typescript
exportToExcel(data: Record<string, unknown>[], filename: string): void
```

- Usa SheetJS (`xlsx`)
- Recebe os dados já filtrados/visíveis na tabela
- Gera arquivo `.xlsx` com nome descritivo (ex: `integrado-filtrado-2026-03-20.xlsx`)
- Chamada pelo componente `ExportButton` em todas as páginas

---

## 9. Importação do Excel (CADASTRO)

**Fluxo client → server (sem expor service role key no browser):**
1. Admin seleciona arquivo `.xlsx` no `CadastroImport.tsx`
2. SheetJS lê o arquivo **client-side** e converte para JSON
3. JSON é enviado via `POST /api/cadastro/import`
4. API route valida que o caller é admin (verifica JWT server-side)
5. API route usa `SUPABASE_SERVICE_ROLE_KEY` para fazer upsert sem RLS

**API Route `app/api/cadastro/import/route.ts`:**
- Recebe array de objetos JSON no body
- Valida formato com Zod
- Executa `supabase.from('cadastro').upsert(rows, { onConflict: 'cpf_cnpj' })`
- Retorna `{ inserted: N, updated: M, errors: [...] }`

**Script CLI `scripts/import-excel.mjs`:**
- Para importação em massa inicial (todas as 3 abas do Excel)
- Lê arquivo local, resolve FK `cadastro_id` por nome durante importação
- Usa service role key diretamente

---

## 10. Estados de UI — Padrão

| Situação | Componente |
|---|---|
| Carregando tabela/gráficos | Skeleton loaders (shadcn `Skeleton`) |
| Carregando formulário submit | Spinner no botão + disabled |
| Importação Excel em progresso | Progress bar + mensagem "Importando..." |
| Sucesso (criar/editar/importar) | Toast verde ("Salvo com sucesso") |
| Erro de validação | Mensagem inline abaixo do campo (React Hook Form) |
| Erro de rede/servidor | Toast vermelho com mensagem do erro |
| Tabela vazia (sem dados) | Empty state com ícone + "Nenhum registro encontrado" |

---

## 11. Variáveis de Ambiente

`.env.local.example`:
```env
# Supabase — obter no painel do projeto em Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key

# Service Role Key — NUNCA usar com prefixo NEXT_PUBLIC_
# Usar APENAS em API routes (server-side) e scripts CLI
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
```

> **Regra de segurança:** `SUPABASE_SERVICE_ROLE_KEY` ignora RLS completamente.
> Nunca deve aparecer em variáveis com prefixo `NEXT_PUBLIC_` nem ser referenciada em componentes client-side.
> Usar exclusivamente em `lib/supabase/admin.ts`, API routes e scripts CLI.

---

## 12. Como Rodar

```bash
# 1. Instalar dependências
cd "APP 2"
npm install

# 2. Configurar variáveis de ambiente
cp .env.local.example .env.local
# Preencher com as credenciais do projeto Supabase

# 3. Executar schema no Supabase
# Copiar supabase-schema.sql → SQL Editor do painel Supabase → Run

# 4. Criar usuário admin
node scripts/create-admin.mjs

# 5. (Opcional) Importar dados do Excel
node scripts/import-excel.mjs

# 6. Iniciar servidor de desenvolvimento
npm run dev
# Abrir http://localhost:3000
```

---

## 13. Middleware (`middleware.ts`)

Usa `createMiddlewareClient` do `@supabase/ssr`:

```typescript
// Padrão oficial Supabase SSR para Next.js 14
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Cria response mutável para renovar cookies
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { /* get/set/remove via request/response */ } }
  )

  // Renova sessão em cada request (evita expiração silenciosa)
  const { data: { session } } = await supabase.auth.getSession()

  // Redireciona para /login se não autenticado
  if (!session && !request.nextUrl.pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

---

## 14. Decisões de Design

| Decisão | Escolha | Motivo |
|---|---|---|
| Auth | Supabase Auth | JWT nativo, RLS integrado, sem backend extra |
| Role storage | `app_metadata.role` | Não editável pelo usuário (evita escalada de privilégio) |
| Permissões RLS | Apenas admin pode INSERT/UPDATE | Operador é somente leitura por design do cliente |
| Delete | Fora de escopo | Usuário não solicitou; RLS bloqueia por padrão |
| Pagination | Server-side (Supabase `.range()`) | Performance com datasets grandes |
| Gráficos | Recharts | Leve, compatível com Next.js, boas opções de barra e pizza |
| Tabelas | TanStack Table (manual mode) | Suporta server-side pagination nativa |
| Export | SheetJS | Padrão do mercado, suporte completo a .xlsx |
| Detalhes | Modal (não nova página) | Mantém contexto de filtros ao voltar |
| Filtros | State local + query Supabase server-side | Performance real, filtragem no banco |
| Import flow | Client parse → POST → server upsert | Service role key nunca exposto ao browser |
| FK INTEGRADO→CADASTRO | `cadastro_id` UUID FK | Integridade referencial real, sem dependência de string |
