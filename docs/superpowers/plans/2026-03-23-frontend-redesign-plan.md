# Frontend Redesign — Boa Safra Sementes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply a Clean Elevated visual redesign (Plus Jakarta Sans, refined spacing, subtle shadows, animation) across all pages without changing any functionality.

**Architecture:** Three sequential phases — Foundation (font + CSS tokens), Shared Components (KpiCard, AppSidebar, AppHeader, FilterCombobox), Module Components (Filters, Tables, Charts, Forms). Each phase is independently verifiable before proceeding to the next.

**Tech Stack:** Next.js 14 App Router · Tailwind CSS · shadcn/ui · `next/font/google` · `tailwindcss-animate ^1.0.7`

---

## File Map

| File | Action | Phase |
|---|---|---|
| `app/layout.tsx` | Modify — import Plus Jakarta Sans, apply `font.variable` to `<html>` | 1 |
| `app/globals.css` | Modify — add `--shadow-card` and `--radius-card` CSS variables | 1 |
| `tailwind.config.ts` | Modify — add `fontFamily.sans` with CSS variable | 1 |
| `components/shared/KpiCard.tsx` | Modify — padding, radius, label/value styles, fade-in animation | 2 |
| `components/layout/AppSidebar.tsx` | Modify — logo text, separator, active/inactive item styles, logout styles | 2 |
| `components/layout/AppHeader.tsx` | Modify — title, email, badge classes | 2 |
| `components/shared/FilterCombobox.tsx` | Modify — `rounded-md` → `rounded-lg` in trigger | 2 |
| `components/integrado/IntegradoFilters.tsx` | Modify — container shadow, input focus classes | 3 |
| `components/campo/CampoFilters.tsx` | Modify — container shadow, input focus classes | 3 |
| `components/integrado/IntegradoTable.tsx` | Modify — header row/cell classes, data row hover | 3 |
| `components/campo/CampoTable.tsx` | Modify — header row/cell classes, data row hover | 3 |
| `components/integrado/IntegradoCharts.tsx` | Modify — container `rounded-2xl`, title `font-bold text-gray-800` | 3 |
| `components/campo/CampoCharts.tsx` | Modify — container `rounded-2xl`, title `font-bold text-gray-800` | 3 |
| `components/integrado/IntegradoForm.tsx` | Modify — dialog title, label helper, inputs `rounded-lg`, save button | 3 |
| `components/campo/CampoForm.tsx` | Modify — dialog title, label helper, inputs `rounded-lg`, save button | 3 |

---

## Task 1: Foundation — Font

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Edit `app/layout.tsx`** — import Plus Jakarta Sans and apply it

Replace the entire file content with:

```tsx
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Boa Safra — Sistema de Gestão",
  description: "Sistema SaaS de gestão de sementes",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={font.variable}>
      <body>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
```

> `font.variable` goes on `<html>`, NOT `<body>`. This ensures Radix UI Dialog portals (which mount at document body level) also inherit the font correctly via the CSS variable.

- [ ] **Step 2: Verify in browser** — open `http://localhost:3000` after `npm run dev`. Open DevTools → Elements, inspect any text node, confirm `font-family` resolves to `Plus Jakarta Sans`. If still showing system font, check that `tailwind.config.ts` has `fontFamily.sans` (done in Task 2).

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: import Plus Jakarta Sans font via next/font/google"
```

---

## Task 2: Foundation — CSS Tokens

**Files:**
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`

- [ ] **Step 1: Edit `app/globals.css`** — add two custom properties inside existing `:root` block

In `app/globals.css`, the `:root` block is at lines 6–27. Add these two variables **before** the closing `}` of `:root`:

```css
/* app/globals.css — add inside :root, after --radius: 0.5rem; */
    --shadow-card: 0 1px 4px rgba(0, 0, 0, 0.07);
    --radius-card: 12px;
```

The `:root` block after the change should end with:
```css
    --radius: 0.5rem;
    --shadow-card: 0 1px 4px rgba(0, 0, 0, 0.07);
    --radius-card: 12px;
  }
```

- [ ] **Step 2: Edit `tailwind.config.ts`** — register the font family

In `tailwind.config.ts`, inside `theme.extend` (currently at line 11), after the `borderRadius` block (lines 55–59), add:

```ts
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
```

The `theme.extend` block should look like:

```ts
    extend: {
      colors: { /* ... existing ... */ },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
```

- [ ] **Step 3: Run build to confirm no TS errors**

```bash
npm run build
```

Expected: Build succeeds with no TypeScript errors.

- [ ] **Step 4: Commit**

```bash
git add app/globals.css tailwind.config.ts
git commit -m "feat: add --shadow-card/--radius-card CSS tokens and fontFamily.sans"
```

---

## Task 3: Shared — KpiCard

**Files:**
- Modify: `components/shared/KpiCard.tsx`

- [ ] **Step 1: Replace `KpiCard.tsx`** with the refined version

```tsx
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  colorClass?: string;
}

export function KpiCard({
  label,
  value,
  icon,
  colorClass = "border-green-agro-700",
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
        "bg-white rounded-2xl border-t-4 p-5 shadow-[0_1px_4px_rgba(0,0,0,0.07)]",
        colorClass
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
          {label}
        </p>
        {icon && <span className="text-green-agro-700">{icon}</span>}
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-gray-900">{value}</p>
    </div>
  );
}
```

**Changes vs current:**
- `p-4` → `p-5`
- `rounded-xl` → `rounded-2xl`
- `shadow-sm` → `shadow-[0_1px_4px_rgba(0,0,0,0.07)]`
- Label: `text-xs font-medium text-gray-500 uppercase tracking-wide` → `text-[10px] font-semibold uppercase tracking-widest text-gray-400`
- Value: `text-2xl font-bold text-gray-800` → `text-2xl font-extrabold tracking-tight text-gray-900`
- Added: `animate-in fade-in-0 slide-in-from-bottom-2 duration-300` wrapper classes (from `tailwindcss-animate`)

- [ ] **Step 2: Verify in browser** — navigate to `/dados/integrado`. KPI cards should load with a subtle fade-up animation. Values should appear bolder and labels slightly smaller/lighter.

- [ ] **Step 3: Commit**

```bash
git add components/shared/KpiCard.tsx
git commit -m "feat: redesign KpiCard — rounded-2xl, extrabold value, fade-in animation"
```

---

## Task 4: Shared — AppSidebar

**Files:**
- Modify: `components/layout/AppSidebar.tsx`

- [ ] **Step 1: Update logo text** — change line 37

Current (line 37):
```tsx
        <span className="font-bold text-green-agro-700 text-lg leading-tight">
```

New:
```tsx
        <span className="text-base font-extrabold tracking-tight text-gray-900">
```

- [ ] **Step 2: Add separator after logo** — insert after the closing `</div>` of the logo block (after line 40)

Current structure (lines 33–40):
```tsx
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
        <div className="w-9 h-9 bg-green-agro-700 rounded-lg flex items-center justify-center">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <span className="text-base font-extrabold tracking-tight text-gray-900">
          Boa Safra
        </span>
      </div>
```

Remove `border-b border-gray-100` from the logo `<div>` and add a separate separator element after it:

```tsx
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5">
        <div className="w-9 h-9 bg-green-agro-700 rounded-lg flex items-center justify-center">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <span className="text-base font-extrabold tracking-tight text-gray-900">
          Boa Safra
        </span>
      </div>
      <div className="h-px bg-green-100 mx-3 my-2" />
```

- [ ] **Step 3: Update active nav item classes** — lines 51–54

Current active class string:
```tsx
"bg-green-agro-50 text-green-agro-700 border-l-4 border-green-agro-700 pl-2"
```

New:
```tsx
"border-l-[3px] border-green-agro-700 pl-2 bg-green-50 font-semibold text-green-agro-700"
```

> Note: `border-l-[3px]` replaces `border-l-4` for a slightly more refined look. `pl-2` compensates for the border. `bg-green-50` is standard Tailwind (same value as `green-agro-50`). `green-agro-700` is the project token.

- [ ] **Step 4: Update inactive nav item classes** — lines 53–54

Current inactive class string:
```tsx
"text-gray-600 hover:bg-gray-50 hover:text-gray-900"
```

New (add transition):
```tsx
"text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150 rounded-lg"
```

- [ ] **Step 5: Update logout button** — line 83

Current:
```tsx
className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
```

New:
```tsx
className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-red-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-150"
```

- [ ] **Step 6: Apply the same active/inactive changes to the Usuários admin link** (lines 64–76) — same class substitution as steps 3–4

- [ ] **Step 7: Verify in browser** — sidebar should show: refined logo text (dark, extrabold), a thin green separator line, active item with left border and slight background, inactive items with smooth hover.

- [ ] **Step 8: Commit**

```bash
git add components/layout/AppSidebar.tsx
git commit -m "feat: redesign AppSidebar — logo, separator, active/inactive styles, logout color"
```

---

## Task 5: Shared — AppHeader & FilterCombobox

**Files:**
- Modify: `components/layout/AppHeader.tsx`
- Modify: `components/shared/FilterCombobox.tsx`

- [ ] **Step 1: Update AppHeader title** — line 21

Current:
```tsx
      <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
```

New:
```tsx
      <h1 className="text-xl font-bold tracking-tight text-gray-900">{title}</h1>
```

- [ ] **Step 2: Update AppHeader email** — line 23

Current:
```tsx
        <span className="text-sm text-gray-500">{user?.email}</span>
```

New:
```tsx
        <span className="text-sm font-medium text-gray-500">{user?.email}</span>
```

- [ ] **Step 3: Update AppHeader badge** — lines 24–27

Current:
```tsx
        <Badge
          variant="outline"
          className="border-green-agro-700 text-green-agro-700"
        >
```

New:
```tsx
        <Badge
          variant="outline"
          className="border border-green-200 bg-green-50 text-green-700 text-xs font-semibold"
        >
```

- [ ] **Step 4: Update FilterCombobox trigger** — line 41 in `FilterCombobox.tsx`

Current:
```tsx
          "inline-flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm font-normal shadow-sm hover:bg-accent hover:text-accent-foreground focus:outline-none",
```

New (`rounded-md` → `rounded-lg`):
```tsx
          "inline-flex items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal shadow-sm hover:bg-accent hover:text-accent-foreground focus:outline-none",
```

- [ ] **Step 5: Verify in browser** — header should have bolder title, badge with green background. Filter dropdowns should have slightly rounder corners.

- [ ] **Step 6: Commit**

```bash
git add components/layout/AppHeader.tsx components/shared/FilterCombobox.tsx
git commit -m "feat: refine AppHeader typography and FilterCombobox rounded-lg trigger"
```

---

## Task 6: Module — Filter Containers

**Files:**
- Modify: `components/integrado/IntegradoFilters.tsx`
- Modify: `components/campo/CampoFilters.tsx`

- [ ] **Step 1: Update IntegradoFilters container** — line 43

Current:
```tsx
    <div className="bg-white rounded-xl border p-4">
```

New:
```tsx
    <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.07)] p-4">
```

- [ ] **Step 2: Add focus styles to IntegradoFilters search Input** — line 51

Current:
```tsx
            className="pl-8 w-48 h-9"
```

New:
```tsx
            className="pl-8 w-48 h-9 focus-visible:ring-green-500/20 focus-visible:border-green-500"
```

- [ ] **Step 3: Update CampoFilters container** — line 33

Current:
```tsx
    <div className="bg-white rounded-xl border p-4">
```

New:
```tsx
    <div className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.07)] p-4">
```

- [ ] **Step 4: Add focus styles to CampoFilters search Input** — line 41

Current:
```tsx
            className="pl-8 w-48 h-9"
```

New:
```tsx
            className="pl-8 w-48 h-9 focus-visible:ring-green-500/20 focus-visible:border-green-500"
```

- [ ] **Step 5: Verify in browser** — filter bars should have a subtle card shadow. Clicking the search input should show a faint green ring.

- [ ] **Step 6: Commit**

```bash
git add components/integrado/IntegradoFilters.tsx components/campo/CampoFilters.tsx
git commit -m "feat: filter containers — card shadow, green focus ring on search input"
```

---

## Task 7: Module — Tables

**Files:**
- Modify: `components/integrado/IntegradoTable.tsx`
- Modify: `components/campo/CampoTable.tsx`

### IntegradoTable

- [ ] **Step 1: Update header TableRow** — line 191

Current:
```tsx
                <TableRow key={hg.id} className="bg-green-agro-50">
```

New:
```tsx
                <TableRow key={hg.id} className="bg-gray-50">
```

- [ ] **Step 2: Update header TableHead** — line 193–195

Current:
```tsx
                    <TableHead
                      key={h.id}
                      className="text-green-agro-700 font-semibold text-xs uppercase"
                    >
```

New (replace, not append):
```tsx
                    <TableHead
                      key={h.id}
                      className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                    >
```

- [ ] **Step 3: Update data row hover** — line 210

Current:
```tsx
                  className="hover:bg-green-agro-50/50"
```

New:
```tsx
                  className="hover:bg-green-50/50 transition-colors duration-100"
```

### CampoTable

- [ ] **Step 4: Update header TableRow** — line 193

Current:
```tsx
                <TableRow key={hg.id} className="bg-green-agro-50">
```

New:
```tsx
                <TableRow key={hg.id} className="bg-gray-50">
```

- [ ] **Step 5: Update header TableHead** — lines 195–197

Current:
```tsx
                    <TableHead
                      key={h.id}
                      className="text-green-agro-700 font-semibold text-xs uppercase"
                    >
```

New:
```tsx
                    <TableHead
                      key={h.id}
                      className="bg-gray-50 text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                    >
```

- [ ] **Step 6: Update data row hover** — line 212

Current:
```tsx
                  className="hover:bg-green-agro-50/50"
```

New:
```tsx
                  className="hover:bg-green-50/50 transition-colors duration-100"
```

- [ ] **Step 7: Update IntegradoTable pagination buttons** — both `<Button variant="outline" size="sm">` elements in the pagination `<div>` (lines 230–245). Add `rounded-lg` and `text-sm font-medium` to each:

Current (both pagination buttons):
```tsx
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
```

New (add className to both prev and next buttons):
```tsx
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg text-sm font-medium"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
```

Apply the same `className="rounded-lg text-sm font-medium"` to the next-page button too.

- [ ] **Step 8: Update CampoTable pagination buttons** — same change as Step 7, in `CampoTable.tsx` (lines 231–246).

- [ ] **Step 9: Verify in browser** — table headers should be gray (not green). Row hover should be a very faint green. Pagination buttons should have rounder corners.

- [ ] **Step 10: Commit**

```bash
git add components/integrado/IntegradoTable.tsx components/campo/CampoTable.tsx
git commit -m "feat: tables — gray header replacing green, refined row hover, rounded pagination"
```

---

## Task 8: Module — Charts

**Files:**
- Modify: `components/integrado/IntegradoCharts.tsx`
- Modify: `components/campo/CampoCharts.tsx`

- [ ] **Step 1: Update IntegradoCharts — all 4 chart containers**

In `IntegradoCharts.tsx`, there are 4 `<div className="bg-white rounded-xl border p-4">` blocks (lines 31, 44, 57, 76). Change each from:
```tsx
      <div className="bg-white rounded-xl border p-4">
```
To:
```tsx
      <div className="bg-white rounded-2xl border p-4">
```

- [ ] **Step 2: Update IntegradoCharts — all 4 chart titles**

Each `<p className="text-sm font-semibold text-gray-700 mb-3">` (lines 32, 45, 58, 77). Change to:
```tsx
        <p className="text-sm font-bold text-gray-800 mb-3">
```

- [ ] **Step 3: Update CampoCharts — all 3 chart containers**

In `CampoCharts.tsx`, there are 3 `<div className="bg-white rounded-xl border p-4">` blocks (lines 26, 39, 58). Change each from:
```tsx
      <div className="bg-white rounded-xl border p-4">
```
To:
```tsx
      <div className="bg-white rounded-2xl border p-4">
```

- [ ] **Step 4: Update CampoCharts — all 3 chart titles**

Each `<p className="text-sm font-semibold text-gray-700 mb-3">` (lines 27, 40, 59). Change to:
```tsx
        <p className="text-sm font-bold text-gray-800 mb-3">
```

- [ ] **Step 5: Verify in browser** — chart cards should have rounder corners. Titles slightly bolder/darker.

- [ ] **Step 6: Commit**

```bash
git add components/integrado/IntegradoCharts.tsx components/campo/CampoCharts.tsx
git commit -m "feat: charts — rounded-2xl containers, bolder section titles"
```

---

## Task 9: Module — Forms

**Files:**
- Modify: `components/integrado/IntegradoForm.tsx`
- Modify: `components/campo/CampoForm.tsx`

### IntegradoForm

- [ ] **Step 1: Update DialogTitle** — line 166

Current:
```tsx
          <DialogTitle className="text-green-agro-700">
```

New:
```tsx
          <DialogTitle className="text-lg font-bold tracking-tight">
```

- [ ] **Step 2: Update the `tf` helper function label** — lines 139–140

The `tf` helper renders a `<Label>` and an `<Input>`. Update the label's implicit className by wrapping it:

Current `tf` helper (lines 138–160):
```tsx
  const tf = (name: keyof FormData, label: string, placeholder = "") => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
```

New — update the `<Label>` element to use uppercase micro-label style:
```tsx
  const tf = (name: keyof FormData, label: string, placeholder = "") => (
    <div className="space-y-1">
      <Label htmlFor={name} className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1 block">{label}</Label>
```

- [ ] **Step 3: Update `<Input>` inside `tf` helper in IntegradoForm** — the `<Input>` at line 145 inside the `tf` helper has no explicit `className`. Add `rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500`:

Current:
```tsx
          <Input
            id={name}
            placeholder={placeholder}
            {...field}
            value={(field.value as string) ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
```

New:
```tsx
          <Input
            id={name}
            placeholder={placeholder}
            className="rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
            {...field}
            value={(field.value as string) ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
```

- [ ] **Step 4: Update `<SelectTrigger>` in IntegradoForm** — the SelectTrigger for `status_plantio` (line 191). Add `className="rounded-lg"`:

Current:
```tsx
                  <SelectTrigger>
```

New:
```tsx
                  <SelectTrigger className="rounded-lg">
```

- [ ] **Step 5: Update save Button in IntegradoForm** — lines 231–233

Current:
```tsx
            <Button
              type="submit"
              className="bg-green-agro-700 hover:bg-green-agro-900"
```

New:
```tsx
            <Button
              type="submit"
              className="bg-green-agro-700 hover:bg-green-agro-900 font-semibold rounded-lg transition-colors"
```

> `green-agro-800` does not exist in this project's palette (only 50/100/300/500/700/900). Always jump from 700 to 900 for hover.

### CampoForm

- [ ] **Step 4: Update DialogTitle** — line 147

Current:
```tsx
          <DialogTitle className="text-green-agro-700">
```

New:
```tsx
          <DialogTitle className="text-lg font-bold tracking-tight">
```

- [ ] **Step 5: Update the `tf` helper function label** — line 121

Current `tf` helper (lines 120–141):
```tsx
  const tf = (name: keyof FormData, label: string) => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
```

New:
```tsx
  const tf = (name: keyof FormData, label: string) => (
    <div className="space-y-1">
      <Label htmlFor={name} className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 mb-1 block">{label}</Label>
```

- [ ] **Step 6: Update `<Input>` inside `tf` helper in CampoForm** — the `<Input>` at line 127 inside the `tf` helper. Add `rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500`:

Current:
```tsx
          <Input
            id={name}
            {...field}
            value={(field.value as string) ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
```

New:
```tsx
          <Input
            id={name}
            className="rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
            {...field}
            value={(field.value as string) ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          />
```

- [ ] **Step 7: Update save Button in CampoForm** — lines 173–175

Current:
```tsx
            <Button
              type="submit"
              className="bg-green-agro-700 hover:bg-green-agro-900"
```

New:
```tsx
            <Button
              type="submit"
              className="bg-green-agro-700 hover:bg-green-agro-900 font-semibold rounded-lg transition-colors"
```

- [ ] **Step 8: Verify in browser** — open a form dialog (Novo or Editar). Title should be dark/bold (not green). Field labels should be tiny uppercase. Inputs have rounder corners with green focus ring. Save button is rounded-lg.

- [ ] **Step 9: Run final build**

```bash
npm run build
```

Expected: No TypeScript errors.

- [ ] **Step 10: Commit**

```bash
git add components/integrado/IntegradoForm.tsx components/campo/CampoForm.tsx
git commit -m "feat: forms — uppercase micro-labels, rounded-lg inputs, refined dialog title and save button"
```

---

## Final Acceptance Checklist

After all tasks are complete, verify each criterion from the spec:

- [ ] `npm run build` passes with no TypeScript errors
- [ ] Plus Jakarta Sans visible across all pages; inspect DevTools to confirm `font-family` is not system font
- [ ] KPI cards: `rounded-2xl`, value is `font-extrabold`, fade-in animation on page load
- [ ] Sidebar: thin green separator after logo; active item has left border + `pl-2`; inactive items have smooth hover
- [ ] FilterCombobox trigger has `rounded-lg`
- [ ] Table headers: `bg-gray-50` and `text-gray-500` (not green); row hover is `hover:bg-green-50/50`
- [ ] Form dialogs: labels are tiny uppercase, title is dark and bold, inputs/selects have `rounded-lg` with green focus ring, save button is rounded-lg
- [ ] No broken features — filters, KPIs, charts, pagination, export, create/edit all work
