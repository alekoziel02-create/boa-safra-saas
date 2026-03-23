# Frontend Redesign — Boa Safra Sementes

**Data:** 2026-03-23
**Abordagem:** Foundation First
**Direção estética:** Clean Elevated

---

## Resumo

Redesign visual progressivo do SaaS Boa Safra Sementes aplicando os princípios do plugin `anthropics/claude-code/frontend-design`: tipografia distintiva, paleta coesa, micro-animações em momentos-chave e composição espacial aprimorada. O sistema mantém toda a funcionalidade existente — apenas aparência é alterada.

---

## Decisões de Design

| Dimensão | Decisão |
|---|---|
| Direção visual | Clean Elevated — branco/verde-claro, espaçamento generoso, sombras sutis |
| Tipografia | Plus Jakarta Sans (Google Font) — pesos 400/500/600/700/800 |
| Sidebar | Labels visíveis + refinamento de tipografia e estados |
| KPI cards | Borda superior colorida refinada (evolução do atual) |
| Animações | fade-in ao carregar KPIs; sem animações de hover |

---

## Fase 1 — Fundação (Tipografia + CSS)

### Pré-requisito verificado
`tailwindcss-animate ^1.0.7` já instalado (`package.json`). As classes `animate-in fade-in-0 slide-in-from-bottom-2 duration-300` estão disponíveis nesta versão.

### Arquivos alterados
- `app/layout.tsx` — importar `Plus_Jakarta_Sans` via `next/font/google`, aplicar variável CSS no `<html>`
- `app/globals.css` — adicionar variáveis `--shadow-card` e `--radius-card`
- `tailwind.config.ts` — registrar `fontFamily.sans` com a variável CSS da fonte

### Especificação

```ts
// app/layout.tsx
import { Plus_Jakarta_Sans } from "next/font/google";
const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});
// Aplicar no elemento <html>, não no <body>:
// <html lang="pt-BR" className={font.variable}>
// Isso garante que o reset Tailwind preflight e portais Radix UI (Dialog)
// herdem a fonte corretamente.
```

```css
/* globals.css — adicionar em :root */
:root {
  --shadow-card: 0 1px 4px rgba(0, 0, 0, 0.07);
  --radius-card: 12px;
}
```

```ts
// tailwind.config.ts — dentro de theme.extend
fontFamily: {
  sans: ["var(--font-sans)", "system-ui", "sans-serif"],
},
```

**Critério de aceitação:** toda a interface exibe Plus Jakarta Sans; `font.variable` aplicado em `<html>`; nenhum fallback para fonte do sistema visível.

---

## Fase 2 — Componentes Compartilhados

### `components/shared/KpiCard.tsx`

| Propriedade | Antes | Depois |
|---|---|---|
| Padding | `p-4` | `p-5` |
| Border-radius | `rounded-xl` | `rounded-2xl` |
| Sombra | `shadow-sm` | `shadow-[0_1px_4px_rgba(0,0,0,0.07)]` |
| Label | `text-xs text-gray-500 uppercase` | `text-[10px] font-semibold uppercase tracking-widest text-gray-400` |
| Valor | `text-2xl font-bold` | `text-2xl font-extrabold tracking-tight text-gray-900` |
| Animação (novo) | nenhuma | `animate-in fade-in-0 slide-in-from-bottom-2 duration-300` no wrapper |

### `components/layout/AppSidebar.tsx`

**Logo:**
```tsx
<span className="text-base font-extrabold tracking-tight text-gray-900">Boa Safra</span>
```
Adicionar separador após logo:
```tsx
<div className="h-px bg-green-100 mx-3 my-2" />
```

**Item ativo** — substituir classes existentes (`border-l-4 border-green-agro-700 pl-2 bg-green-agro-50 text-green-agro-700`) por:
```
border-l-[3px] border-green-agro-700 pl-2 bg-green-50 font-semibold text-green-agro-700
```
> Nota: `pl-2` é mantido para compensar o deslocamento causado pela borda esquerda. Cor usa `green-agro-700` (token do projeto), não `green-700` (Tailwind padrão) — ambos resolvem para `#15803d` mas devemos usar o token do projeto para evitar drift.

**Item inativo:**
```
text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150 rounded-lg
```

**Botão sair:**
```
text-red-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150
```

### `components/layout/AppHeader.tsx`

- **Título:** `text-xl font-bold tracking-tight text-gray-900`
- **Email:** `text-sm font-medium text-gray-500`
- **Badge role:** `border border-green-200 bg-green-50 text-green-700 text-xs font-semibold`

### `components/shared/FilterCombobox.tsx`

O trigger atual usa `rounded-md`. Atualizar para `rounded-lg` para consistência com inputs e formulários:

```tsx
// Substituir rounded-md por rounded-lg no PopoverTrigger className
"inline-flex items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal shadow-sm hover:bg-accent hover:text-accent-foreground focus:outline-none"
```

### `components/shared/ExportButton.tsx`

**Sem alteração.** Mantém `variant="outline"` com `border-green-agro-700 text-green-agro-700 hover:bg-green-agro-50`. Já está alinhado com a paleta do projeto.

---

## Fase 3 — Componentes de Módulo

### Filtros (`IntegradoFilters`, `CampoFilters`)

Container:
- Substituir `border` por `border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.07)]`

Input de busca — adicionar ao `className`:
```
focus-visible:ring-green-500/20 focus-visible:border-green-500
```

### Tabelas (`IntegradoTable`, `CampoTable`)

**Cabeçalho — substituição (não adição):**

Em `<TableRow>` do header: **remover** `bg-green-agro-50`, **adicionar** `bg-gray-50`

Em cada `<TableHead>`: **remover** `text-green-agro-700 font-semibold text-xs uppercase`, **adicionar**:
```
bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500
```

**Linhas de dados:**
```
hover:bg-green-50/50 transition-colors duration-100
```

**Paginação:** botões com `rounded-lg`, texto `text-sm font-medium`

### Gráficos (`IntegradoCharts`, `CampoCharts`)

- Containers: `rounded-xl` → `rounded-2xl`
- Títulos: `text-sm font-semibold text-gray-700` → `text-sm font-bold text-gray-800`
- Cores dos charts: mantidas sem alteração

### Formulários (Dialogs — `IntegradoForm`, `CampoForm`)

- Título do Dialog: `text-lg font-bold tracking-tight`
- Labels dos campos: `text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1`
- Inputs e Selects: `rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500`
- Botão salvar: `bg-green-agro-700 hover:bg-green-agro-900 font-semibold rounded-lg transition-colors`
  > Usa os tokens do projeto (`green-agro-700` / `green-agro-900`). `green-agro-800` não existe na paleta — pula direto para 900 (`#14532d`).

---

## O que NÃO muda

- Estrutura de layout (sidebar + main content)
- Lógica de filtros, KPIs e gráficos
- Paleta de cores principal (green-agro tokens)
- `ExportButton` — comportamento e estilo mantidos
- API routes, hooks, queries, tipos

---

## Critérios de Aceitação Globais

1. `npm run build` sem erros TypeScript
2. Plus Jakarta Sans visível em todas as páginas; `font.variable` em `<html>`
3. KPI cards com `rounded-2xl`, valor `font-extrabold`, animação fade-in ao carregar
4. Sidebar: separador após logo; item ativo com `border-green-agro-700` e `pl-2`; itens inativos com hover suave
5. `FilterCombobox` trigger com `rounded-lg`
6. Tabelas: header `bg-gray-50 text-gray-500`; linhas com `hover:bg-green-50/50`
7. Formulários: labels uppercase tracking-wide; inputs `rounded-lg`
8. Nenhuma funcionalidade quebrada
