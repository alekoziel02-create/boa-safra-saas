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
| Animações | fade-in ao carregar KPIs e tabela; sem animações de hover |

---

## Fase 1 — Fundação (Tipografia + CSS)

### Arquivos alterados
- `app/layout.tsx` — importar `Plus_Jakarta_Sans` via `next/font/google`, aplicar como `className` no `<body>`
- `app/globals.css` — adicionar variáveis `--shadow-card` e `--radius-card`; garantir `font-family: var(--font-sans)` no body
- `tailwind.config.ts` — registrar `fontFamily.sans` com a variável CSS da fonte

### Especificação

```ts
// app/layout.tsx
import { Plus_Jakarta_Sans } from "next/font/google";
const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});
// aplicar: <body className={font.variable}>
```

```css
/* globals.css — adicionar */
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

**Critério de aceitação:** toda a interface exibe Plus Jakarta Sans; sem fallback para fonte do sistema visível.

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
| Animação | nenhuma | `animate-in fade-in-0 slide-in-from-bottom-2 duration-300` |

### `components/layout/AppSidebar.tsx`

- **Logo:** `<span className="text-base font-extrabold tracking-tight">Boa Safra</span>` + separador `<div className="h-px bg-green-100 mx-3 my-2" />`
- **Item ativo:** `bg-green-50 border-l-[3px] border-green-700 text-green-700 font-semibold`
- **Item inativo:** `text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150`
- **Botão sair:** `text-red-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150`

### `components/layout/AppHeader.tsx`

- **Título:** `text-xl font-bold tracking-tight text-gray-900`
- **Email:** `text-sm font-medium text-gray-500`
- **Badge role:** `border border-green-200 bg-green-50 text-green-700 text-xs font-semibold`

---

## Fase 3 — Componentes de Módulo

### Filtros

Todos os containers de filtro (`IntegradoFilters`, `CampoFilters`):
- `className`: trocar `border` por `border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.07)]`
- Input busca: adicionar `focus-visible:ring-green-500/20 focus-visible:border-green-500`

### Tabelas (`IntegradoTable`, `CampoTable`)

- `<th>`: adicionar `bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500`
- `<tr>`: adicionar `hover:bg-green-50/50 transition-colors duration-100`
- Paginação: `rounded-lg` nos botões, `text-sm font-medium`

### Gráficos (`IntegradoCharts`, `CampoCharts`)

- Containers: `rounded-xl` → `rounded-2xl`
- Títulos: `text-sm font-semibold` → `text-sm font-bold text-gray-800`
- Sem alteração nas cores dos charts (verde-700 e verde-300 mantidos)

### Formulários (Dialogs)

- Título: `text-lg font-bold tracking-tight`
- Labels: `text-[10px] font-semibold uppercase tracking-widest text-gray-500`
- Inputs: `rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500`
- Botão salvar: `bg-green-700 hover:bg-green-800 font-semibold rounded-lg transition-colors`

---

## O que NÃO muda

- Estrutura de layout (sidebar + main content)
- Lógica de filtros, KPIs e gráficos
- Paleta de cores principal (green-700, green-50)
- Componentes funcionais (FilterCombobox, ExportButton comportamento)
- API routes, hooks, queries

---

## Critérios de Aceitação Globais

1. Build TypeScript sem erros (`npm run build` limpo)
2. Plus Jakarta Sans visível em todas as páginas
3. KPI cards com borda superior colorida, valor em peso 800
4. Sidebar com estados ativo/inativo/hover corretos
5. Tabelas com header cinza e hover verde-claro nas linhas
6. Formulários com labels em uppercase tracking-wide
7. Nenhuma funcionalidade quebrada
