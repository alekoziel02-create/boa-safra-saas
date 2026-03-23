# PRD — Boa Safra Sementes SaaS

**Produto:** Sistema web SaaS para gestão da produção de sementes
**Empresa:** Boa Safra Sementes
**Versão atual:** 1.0 (em produção no dev server)
**Última atualização:** 2026-03-23

---

## 1. Visão do Produto

Sistema web para a equipe da Boa Safra acompanhar e gerenciar toda a cadeia de produção de sementes: desde o cadastro de produtores, passando pelos contratos integrados por safra, até o controle de cada campo/talhão cultivado.

**Principais objetivos:**
- Centralizar dados de produtores, contratos e campos em um único sistema
- Permitir análise visual rápida via KPIs e gráficos
- Controlar acesso por perfil (admin edita, operador/visualizador só lê)
- Exportar dados para Excel com filtros aplicados

---

## 2. Usuários e Permissões

| Perfil | Acesso |
|---|---|
| `admin` | Tudo: criar, editar, gerenciar usuários, importar Excel |
| `operador` | Visualizar todos os módulos + exportar Excel |
| `visualizador` | Visualizar todos os módulos + exportar Excel |

**Regras de segurança:**
- Roles armazenadas em `app_metadata.role` (não editável pelo próprio usuário)
- RLS no Supabase: SELECT para todos autenticados; INSERT/UPDATE apenas admin
- Todas as mutações passam por API routes server-side (não direto do browser)
- `SUPABASE_SERVICE_ROLE_KEY` nunca exposta ao browser

---

## 3. Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 14 App Router + TypeScript |
| Estilização | Tailwind CSS + tema Green Agro customizado |
| Componentes | shadcn/ui (Radix UI) |
| Banco de dados | Supabase (PostgreSQL) — projeto `boa-safra-prod-2` |
| Autenticação | Supabase Auth (JWT + cookies via `@supabase/ssr`) |
| Gráficos | Recharts |
| Excel | SheetJS (xlsx) |
| Formulários | React Hook Form + Zod + padrão `Controller` |
| Tabelas | TanStack Table v8 (manualPagination: true) |

---

## 4. Arquitetura de Dados

### Tabelas
```
cadastro          → produtores/parceiros
integrado         → contratos por safra (FK: cadastro_id → cadastro.id)
campos            → talhões/campos (FK: integrado_id → integrado.id)
```

### Views de KPI agregadas
```
integrado_kpis    → totais sem filtro (performance)
campo_kpis        → totais sem filtro (performance)
```

### Fluxo de mutations
```
Component → fetch /api/<entidade> → API route verifica role (server client)
                                  → executa upsert (admin client, bypassa RLS)
```

---

## 5. Módulos

### 5.1 Login (`/login`)
- Email + senha via Supabase Auth
- Sem cadastro público (usuários criados só pelo admin)
- Middleware protege todas as rotas não-login

---

### 5.2 CADASTRO (`/dados/cadastro`)

**Finalidade:** Base de produtores/parceiros da Boa Safra.

**Filtros:**
- Busca por texto livre (nome ou CPF/CNPJ)

**KPIs:** *(não implementados — módulo mais simples)*

**Tabela (8 colunas, server-side pagination):**
Nome | CPF/CNPJ | Cidade | UF | Região | Inscrição Estadual | Ações

**Admin:** Criar, Editar, Importar Excel (.xlsx)
**Todos:** Exportar Excel

**Importação Excel:**
1. SheetJS lê o arquivo client-side → envia JSON para `POST /api/cadastro/import`
2. API route valida (Zod) + upsert por `cpf_cnpj` (admin client)

---

### 5.3 INTEGRADO (`/dados/integrado`)

**Finalidade:** Contratos de integração por safra — área plantada, volume, status.

**Filtros ativos (8 comboboxes + busca livre):**
Safra | Cultivar | Produtor | Local do Beneficiamento | UF | Status Plantio | Tipo Campo | Tipo Contrato
+ campo de texto livre (busca por produtor, cultivar, município, local beneficiamento)

**KPIs (atualizam com filtros):**
Total de Contratos | Área Total (ha) | Cultivando | Colhendo | Colhido | Finalizado | Aguardando | Volume Total (bags) | Valor Total (R$)

**Gráficos (atualizam com filtros, usam todos os registros — não paginados):**
- Barras: Área (ha) por UF
- Barras horizontais: Volume (bags) por Cultivar (nome completo, largura dinâmica)
- Pizza: Distribuição por Produtor (top 10, baseado em contagem de contratos)

**Tabela (server-side pagination, 20 registros/página):**
Nome Produtor | Safra | UF | Município | Local Beneficiamento | Cultivar | Área (ha) | Status

**"Ver Detalhes":** modal com todos os ~40 campos do registro

**Admin:** Criar, Editar
**Todos:** Exportar Excel (dados da página atual)

---

### 5.4 CAMPO (`/dados/campo`)

**Finalidade:** Controle de talhões/campos de produção — plantio, fenologia, colheita.

**Filtros ativos (7 comboboxes + busca livre):**
Campo (código) | Produtor | Cooperado | Cultivar | UF | Município | Talhão
+ campo de texto livre (busca por produtor, cultivar, município, cooperado, talhão)

**KPIs (atualizam com filtros):**
Total de Campos | Área Total (ha) | Área Colhida (ha) | Volume Total (kg) | Produtividade Média (sc/60kg)

**Gráficos (atualizam com filtros, usam todos os registros — não paginados):**
- Barras: Área (ha) por Município (top 8, nomes completos)
- Barras horizontais: Produtividade por Cultivar (top 8; fallback para contagem de registros quando `produtividade_sc60kg` é null, com tooltip adaptado)
- Pizza: Distribuição por Produtor (top 10)

**Tabela (server-side pagination, 20 registros/página):**
Campo | Produtor | Cooperado | Cultivar | Município | UF | Área (ha) | Situação | Produtividade

**"Ver Detalhes":** modal com todos os ~50 campos do registro

**Admin:** Criar, Editar
**Todos:** Exportar Excel (dados da página atual)

---

### 5.5 USUÁRIOS (`/usuarios`) — apenas admin

**Funcionalidades:**
- Listar usuários (via `supabase.auth.admin.listUsers()`)
- Criar usuário (nome, email, senha, perfil)
- Editar usuário (nome e perfil — não a senha inline)
- Exportar Excel

---

## 6. Padrões de Implementação

### Formulários de edição
- Padrão `Controller` obrigatório (não `register`) para todos os campos
- `formKey` counter no parent → força remount completo a cada abertura do modal
- `useEffect([open, initial, reset])` chama `reset()` com mapeamento explícito de campos
- Sem isso: Radix Dialog com animação impede que `register` (uncontrolled) funcione corretamente

### Paginação server-side
- Supabase `.range((page-1)*pageSize, page*pageSize-1)` com `{ count: "exact" }`
- TanStack Table em `manualPagination: true` — nunca armazena o dataset completo
- Exportação envia apenas os dados da página atual (não o dataset completo)

### Filtros e debounce
- Estado de filtros no componente page
- `useDebounce(filters, 300)` antes de passar para o hook
- Filtros como comboboxes (`FilterCombobox`) populados das opções do banco
- `loadOptions` separado de `loadData`: opções carregam uma vez no mount, não a cada filtro

### Charts — dados independentes da paginação
- Cada gráfico tem sua própria query no banco (ex: `getCampoProdutorStats`, `getCampoMunicipioStats`)
- Essas queries buscam **todos** os registros filtrados (sem `.range()`)
- Permite gráficos representativos independente de qual página está visível na tabela

### Realtime
- `useRef` armazena a função `loadData` mais recente
- Subscription criada uma única vez (`useEffect([], [])`)
- Callback da subscription sempre chama `loadDataRef.current()` (não recria a subscription a cada filtro)

### Supabase clients (não misturar)
| Client | Arquivo | Quando usar |
|---|---|---|
| Browser | `lib/supabase/client.ts` | Hooks, componentes |
| Server | `lib/supabase/server.ts` | Server Components, verificação de role em API routes |
| Admin | `lib/supabase/admin.ts` | Mutações em API routes e scripts |

---

## 7. Tema Visual

- **Primário:** `#15803d` (green-700)
- **Acento:** `#86efac` (green-300)
- **Fundo:** `#f0fdf4` (green-50)
- **Sidebar:** branco, borda verde esquerda no item ativo
- **Cards KPI:** branco, borda colorida no topo

**Status badges INTEGRADO:**
- CULTIVANDO → azul
- COLHENDO → amarelo
- COLHIDO → verde
- FINALIZADO → cinza
- AGUARDANDO → laranja

---

## 8. Variáveis de Ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=         # URL do projeto Supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=    # Anon key (pública)
SUPABASE_SERVICE_ROLE_KEY=        # Service role key — NUNCA com prefixo NEXT_PUBLIC_
```

---

## 9. Comandos

```bash
npm run dev                               # servidor dev em localhost:3000
npm run build                             # build de produção + verificação TypeScript
npm run lint                              # ESLint

node scripts/create-admin.mjs            # criar primeiro usuário admin
node scripts/import-excel.mjs <file.xlsx> # importar dados em massa do Excel
```

---

## 10. Backlog / Melhorias Conhecidas

| Item | Prioridade | Status | Notas |
|---|---|---|---|
| Gráficos INTEGRADO (Área por UF e Volume por Cultivar) usavam dados paginados | Alta | ✅ Concluído | `getIntegradoUfStats` e `getIntegradoCultivarStats` com query dedicada |
| Validação Zod server-side nas API routes | Média | ✅ Concluído | Schemas Zod em `/api/integrado` e `/api/campo` |
| Exportação Excel — exportar todos os registros filtrados (não só a página atual) | Média | ✅ Concluído | `getIntegradoExport` e `getCampoExport`; `ExportButton` suporta `getData` assíncrono com spinner |
| Testes automatizados | Baixa | Pendente | Sem suite de testes; verificação manual via dev server |
| Troca de senha inline na página de Usuários | Baixa | Pendente | Atualmente requer reset por email |
