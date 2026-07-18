# Melhorias de paginação em lista de pessoas cadastradas

**Session ID:** ses_09017e2f5ffeiC3yB6yxwHFJW9
**Created:** 7/17/2026, 8:48:30 AM
**Updated:** 7/17/2026, 9:08:45 AM

---

## User

A área das pessoas cadastradas não tem alternativa para mostrar mais pessoas quando a quantidade de pessoas excede aquela que exibível na tela. Me sugira mudanças. 

---

## Assistant (Plan · GLM-5.2 · 95.0s)

_Thinking:_

The user wants suggestions for changes to the "Pessoas Cadastradas" area when the number of people exceeds what's visible on screen. Let me explore the codebase first.

**Tool: task**

**Input:**
```json
{
  "description": "Find Cadastradas UI code",
  "prompt": "Explore this project at /home/jefnotebook/Programas/gerador_de_modelos to find the UI code for the \"Cadastradas\" panel — the list of registered people (Pessoas) shown as cards. I need to understand:\n\n1. Which file(s) render this list/panel and the cards\n2. The current HTML structure and CSS styling (how cards are laid out, dimensions, spacing)\n3. Whether there is any existing overflow handling, scroll, pagination, or \"show more\" mechanism\n4. How cards are dynamically added (template/clone pattern or generated)\n5. Any related constants (card height, viewport sizing, list container height)\n6. The technology stack (vanilla HTML/JS? framework? build setup)\n\nReport back with:\n- Exact file paths and line numbers for the panel, list container, card template, and any styling\n- A description of the current layout approach\n- Whether the panel has fixed height, scroll, etc.\n- Any existing tests for this area\n\nBe thorough. Use Read, Glob, and Grep as needed. Do NOT modify any files.",
  "subagent_type": "explore"
}
```

**Output:**
```
<task id="ses_09017caf1ffeGhSKLH2cW3WkPj" state="completed">
<task_result>
I have a complete picture. Here is my thorough report on the "Cadastradas" panel.

## Summary

The "Cadastradas" panel is the right-hand portion of the left column on the dashboard, listing every persisted Person as a clickable card. It is rendered by React/Tailwind components with pagination (no infinite scroll, no "show more").

## 1. Files that render the panel and cards

| Concern | File | Lines |
|---|---|---|
| Page composition / left column / "Cadastradas" header | `/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/pages/DashboardPage.tsx` | 230–279 (panel: 264–278; title "Cadastradas" at line 267) |
| List container + pagination wiring | `/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonList.tsx` | 1–80 (whole file) |
| Card template (single card) | `/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonCard.tsx` | 1–65 (whole file) |
| Pagination UI | `/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Pagination.tsx` | 1–51 |
| App shell / viewport overflow behavior | `/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/layouts/AppLayout.tsx` | 1–18 |
| Global CSS for FullHD no-scroll behavior | `/home/jefnotebook/Programas/gerador_de_modelos/src/index.css` | 1–38 (key block: lines 25–38) |

## 2. Current HTML structure and CSS approach

All styling is Tailwind utility classes — there is no separate CSS file for these components, and no CSS-module / styled-components.

**Outer left column** (`DashboardPage.tsx:232`):

```
<div className="flex w-80 flex-shrink-0 flex-col gap-3 xl:w-96">
```
- Fixed width `w-80` (20rem / 320px), `xl:w-96` (24rem / 384px).
- Vertical flex with `gap-3` (0.75rem) between the three children: header row, form card, list card.

**List panel wrapper** (`DashboardPage.tsx:265–268`):

```
<div className="flex min-h-0 flex-1 flex-col rounded-lg border border-gray-200 bg-white p-3">
  <div className="mb-2 flex-shrink-0 text-sm font-medium text-gray-700">Cadastradas</div>
  <PersonList ... pageSize={6} />
```
- `flex-1` + `min-h-0` lets the list absorb remaining vertical space in the left column. `p-3` padding (0.75rem).

**PersonList internal layout** (`PersonList.tsx:57–79`):

```
<div className="flex min-h-0 flex-1 flex-col">           // root
  <div className="flex flex-1 flex-col gap-2 overflow-y-auto xl:overflow-hidden">  // cards container
    {pageItems.map(person => <PersonCard ... />)}
  </div>
  <Pagination .../>
</div>
```
- Cards are stacked vertically with `gap-2` (0.5rem).
- `overflow-y-auto` on small/medium screens, `xl:overflow-hidden` on `xl` (≥1280px) break‑points — relies on pagination to avoid overflow at large sizes.

**PersonCard markup** (`PersonCard.tsx:13–63`):

```
<div role="button" tabIndex={0}
  className="cursor-pointer rounded-lg border p-3 transition-colors focus:ring-2 ...">
  <div className="flex items-start justify-between">
    <div className="min-w-0 flex-1">
      <h4 className="truncate text-sm font-medium text-gray-900">{person.name}</h4>
      <p className="mt-0.5 text-xs text-gray-500">{person.cpf.formatted}</p>
      {isSelected && saveStatus !== 'idle' && <p className="mt-1 text-xs">…</p>}
    </div>
    <div className="ml-2 flex flex-shrink-0 gap-1">
      <button … aria-label={`Remover ${person.name}`}>…trash svg…</button>
    </div>
  </div>
</div>
```
- No explicit height; card height is intrinsic (~ `p-3` padding plus two/three lines of text ≈ 56–72px).
- Selected card: `border-blue-400 bg-blue-50`; non-selected: `border-gray-200 hover:border-blue-300 hover:bg-blue-50`.
- Name uses `truncate` so long names clip with ellipsis rather than wrapping.

## 3. Overflow / scroll / pagination / "show more"

- **Pagination** is the sole overflow-management mechanism. There is **no** "show more", no virtualization, no infinite scroll.
- The page size for the Persons list is **`6`**, passed as a prop from `DashboardPage.tsx:276` (`pageSize={6}`); default in `PersonList.tsx:25` is also `6`.
- State held locally in `PersonList` via `useState` (`page`), `useEffect` at `PersonList.tsx:30–32` clamps `page` back to `pageCount` when the list shrinks.
- The visible slice is computed with `persons.slice(start, start + pageSize)` (`PersonList.tsx:54–55`).
- The `Pagination` component (`Pagination.tsx:16`) returns `null` when `totalItems === 0` or `pageCount <= 1`, so for ≤6 persons there is no footer at all.
- The footer shows "{firstIndex}–{lastIndex} de {totalItems}" plus Anterior/Próximo buttons.
- Scroll behavior: on screens < `xl` (1280px) the cards container is `overflow-y-auto`, so it can scroll. On `xl`+ it is `overflow-hidden`, intending that ≤6 cards always fit. The global rule in `index.css:28–37` additionally hides the root scrollbars at FullHD (`min-width: 1920px and min-height: 1080px`).

## 4. How cards are dynamically added

There is **no template-clone / DOM-templating pattern**. Cards are produced declaratively by React:

```
{pageItems.map((person) => (
  <PersonCard key={person.id} person={person} isSelected={person.id === selectedId}
              onSelect={onSelect} onDelete={onDelete}
              saveStatus={saveStatus[person.id] ?? 'idle'} />
))}
```
(`PersonList.tsx:60–69`)

Person objects originate from the Zustand store `usePersonStore` (see `DashboardPage.tsx:36–48`), which is loaded/mutated through `loadPersons`, `createPerson`, `updatePerson`, `deletePerson` (backed by Dexie/IndexedDB). When a Person is created/deleted the store updates `persons`, `DashboardPage` re-renders, and only the current page's slice maps to `PersonCard` elements.

## 5. Related constants

There are **no named constants** for card height, list container height, or viewport sizing. The only value is the hardcoded page size:

- `DashboardPage.tsx:276` — `pageSize={6}` (Persons)
- `DashboardPage.tsx:345` — `pageSize={8}` (ODT models, the analogous list)
- `PersonList.tsx:15, 25` — `pageSize?: number` prop, default `6`

All layout dimensions come from Tailwind tokens: `w-80`/`xl:w-96` column widths, `p-3` padding, `gap-2` card spacing, `min-h-0` / `flex-1` for flex sizing. There is no JS-side measurement of card height or viewport.

## 6. Technology stack

- **Framework**: React 19 (`react@^19.2.7`, `react-dom@^19.2.7`) with `@vitejs/plugin-react` (`package.json:21,35`).
- **Language**: TypeScript (`typescript ~6.0.2`, `tsconfig.app.json`/`tsconfig.json`).
- **Build / dev server / bundler**: Vite 8 (`vite@^8.1.1`, `vite.config.ts`).
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` plugin; imported in `src/index.css` with `@import "tailwindcss";`.
- **State**: Zustand 5 (`zustand@^5.0.3`) — see `src/presentation/stores/usePersonStore.ts` and siblings.
- **Persistence**: Dexie 4 (IndexedDB wrapper, `dexie@^4.0.11`).
- **Other deps**: `comlink` (Web Worker comms), `jszip` (ODT manipulation), `zod` (schemas/validation), `vite-plugin-pwa`.
- **Testing**: Vitest 2 + `@testing-library/react` + `@testing-library/jest-dom` + `fake-indexeddb` + `jsdom` (`vitest.config.ts`, `src/test-setup.ts`). Tests live under `tests/{unit,integration,e2e,fixtures}`.

## Tests covering this area

There are **no tests** for the Cadastradas panel. I searched the entire `tests/` tree for `PersonList`, `PersonCard`, `Pagination`, `Cadastradas`, and `pageSize` and found zero matches. The `tests/e2e/` directory is empty. Existing unit/integration tests only cover `application/`, `domain/`, `infrastructure/` (e.g. `DexiePersonRepository.test.ts`, `ProcessOdtPipeline.test.ts`); no presentation-layer tests exist.

## Layout summary (current approach)

- The whole app is a single dashboard with two columns inside `AppLayout` (which itself is `lg:h-[100dvh] lg:overflow-hidden`). At `lg` and up the viewport never scrolls; below `lg` it does.
- The left column is a fixed-width flex column (`w-80`/`xl:w-96`). From top to bottom: header row (title + "+ Nova Pessoa"), the PersonForm card, then the Cadastradas card — the latter `flex-1 min-h-0` so it grows to fill remaining height.
- Inside Cadastradas, only the current page (default 6 cards) is rendered. Cards are a vertical flex stack with `gap-2`.
- The panel has **no fixed pixel height** — it is bounded by the flex parent. On `xl+` it relies on `overflow-hidden` + pagination to prevent overflow; below `xl` it becomes `overflow-y-auto`, so when more than ~6 cards exist (or cards wrap), the panel scrolls internally.
- Pagination sits as a non-flex (`flex-shrink-0` via being a sibling after the flex-1 cards container) footer below the cards; it auto-hides when out of range.

Exact reference points to keep in mind if you plan changes: the page size prop is `DashboardPage.tsx:276`; the panel wrapper is `DashboardPage.tsx:265–278`; the cards container with the `overflow-y-auto xl:overflow-hidden` switch is `PersonList.tsx:59`; the card component is `PersonCard.tsx:13`.
</task_result>
</task>
```

---

## Assistant (Plan · GLM-5.2 · 2.8s)

_Thinking:_

Let me check the actual files to verify and understand the issue fully.

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonList.tsx"
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonList.tsx</path>
<type>file</type>
<content>
1: import { useState, useEffect } from 'react'
2: import type { Person } from '@domain/entities/Person'
3: import { PersonCard } from '@presentation/components/persons/PersonCard'
4: import { Spinner } from '@presentation/components/ui/Spinner'
5: import { Pagination } from '@presentation/components/ui/Pagination'
6: import type { SaveStatus } from '@presentation/stores/usePersonStore'
7: 
8: interface PersonListProps {
9:   persons: Person[]
10:   selectedId: string | null
11:   loading: boolean
12:   onSelect: (id: string) => void
13:   onDelete: (id: string) => void
14:   saveStatus?: Record<string, SaveStatus>
15:   pageSize?: number
16: }
17: 
18: export function PersonList({
19:   persons,
20:   selectedId,
21:   loading,
22:   onSelect,
23:   onDelete,
24:   saveStatus = {},
25:   pageSize = 6,
26: }: PersonListProps) {
27:   const [page, setPage] = useState(1)
28:   const pageCount = Math.max(1, Math.ceil(persons.length / pageSize))
29: 
30:   useEffect(() => {
31:     if (page > pageCount) setPage(pageCount)
32:   }, [page, pageCount])
33: 
34:   if (loading) {
35:     return (
36:       <div className="flex flex-1 items-center justify-center py-4">
37:         <Spinner />
38:       </div>
39:     )
40:   }
41: 
42:   if (persons.length === 0) {
43:     return (
44:       <div className="flex flex-1 items-center justify-center py-8 text-center text-sm text-gray-500">
45:         <div>
46:           Nenhuma pessoa cadastrada.
47:           <br />
48:           Use o formulário acima para cadastrar.
49:         </div>
50:       </div>
51:     )
52:   }
53: 
54:   const start = (page - 1) * pageSize
55:   const pageItems = persons.slice(start, start + pageSize)
56: 
57:   return (
58:     <div className="flex min-h-0 flex-1 flex-col">
59:       <div className="flex flex-1 flex-col gap-2 overflow-y-auto xl:overflow-hidden">
60:         {pageItems.map((person) => (
61:           <PersonCard
62:             key={person.id}
63:             person={person}
64:             isSelected={person.id === selectedId}
65:             onSelect={onSelect}
66:             onDelete={onDelete}
67:             saveStatus={saveStatus[person.id] ?? 'idle'}
68:           />
69:         ))}
70:       </div>
71:       <Pagination
72:         page={page}
73:         pageCount={pageCount}
74:         onPageChange={setPage}
75:         totalItems={persons.length}
76:         pageSize={pageSize}
77:       />
78:     </div>
79:   )
80: }

(End of file - total 80 lines)
</content>
```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Pagination.tsx"
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Pagination.tsx</path>
<type>file</type>
<content>
1: interface PaginationProps {
2:   page: number
3:   pageCount: number
4:   onPageChange: (page: number) => void
5:   totalItems: number
6:   pageSize: number
7: }
8: 
9: export function Pagination({
10:   page,
11:   pageCount,
12:   onPageChange,
13:   totalItems,
14:   pageSize,
15: }: PaginationProps) {
16:   if (totalItems === 0 || pageCount <= 1) return null
17: 
18:   const firstIndex = (page - 1) * pageSize + 1
19:   const lastIndex = Math.min(page * pageSize, totalItems)
20: 
21:   return (
22:     <div className="flex items-center justify-between gap-2 pt-2">
23:       <span className="text-xs text-gray-500">
24:         {firstIndex}–{lastIndex} de {totalItems}
25:       </span>
26:       <div className="flex items-center gap-2">
27:         <button
28:           type="button"
29:           onClick={() => onPageChange(page - 1)}
30:           disabled={page <= 1}
31:           className="rounded-md px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
32:           aria-label="Página anterior"
33:         >
34:           ‹ Anterior
35:         </button>
36:         <span className="text-xs text-gray-500">
37:           {page}/{pageCount}
38:         </span>
39:         <button
40:           type="button"
41:           onClick={() => onPageChange(page + 1)}
42:           disabled={page >= pageCount}
43:           className="rounded-md px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
44:           aria-label="Próxima página"
45:         >
46:           Próximo ›
47:         </button>
48:       </div>
49:     </div>
50:   )
51: }

(End of file - total 51 lines)
</content>
```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/pages/DashboardPage.tsx",
  "offset": 225,
  "limit": 60
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/pages/DashboardPage.tsx</path>
<type>file</type>
<content>
225:   }, [clearSelection, selectAll])
226: 
227:   const currentSaveStatus = selectedPersonId ? (saveStatus[selectedPersonId] ?? 'idle') : 'idle'
228: 
229:   return (
230:     <div className="flex min-h-0 flex-1 gap-6 py-4">
231:       {/* Painel Esquerdo - Pessoas */}
232:       <div className="flex w-80 flex-shrink-0 flex-col gap-3 xl:w-96">
233:         <div className="flex flex-shrink-0 items-center justify-between">
234:           <h2 className="text-base font-semibold text-gray-900">Pessoas</h2>
235:           {selectedPerson && (
236:             <button
237:               onClick={handleNewPerson}
238:               className="text-xs text-blue-600 hover:text-blue-800"
239:               type="button"
240:             >
241:               + Nova Pessoa
242:             </button>
243:           )}
244:         </div>
245: 
246:         {/* Formulário */}
247:         <div className="flex-shrink-0 rounded-lg border border-gray-200 bg-white p-3">
248:           <div className="mb-2 flex items-center justify-between">
249:             <h3 className="truncate text-sm font-medium text-gray-700">
250:               {selectedPerson ? `Editar: ${selectedPerson.name}` : 'Nova Pessoa'}
251:             </h3>
252:           </div>
253:           <PersonForm
254:             key={selectedPerson?.id ?? 'new'}
255:             initialData={selectedPerson}
256:             defaultValues={selectedPerson ? undefined : defaults}
257:             mode={selectedPerson ? 'edit' : 'create'}
258:             onSubmit={!selectedPerson ? handleCreatePerson : undefined}
259:             onChange={selectedPerson ? handleAutosave : undefined}
260:             saveStatus={selectedPerson ? currentSaveStatus : undefined}
261:           />
262:         </div>
263: 
264:         {/* Lista */}
265:         <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-gray-200 bg-white p-3">
266:           <div className="mb-2 flex-shrink-0 text-sm font-medium text-gray-700">
267:             Cadastradas
268:           </div>
269:           <PersonList
270:             persons={persons}
271:             selectedId={selectedPersonId}
272:             loading={personsLoading}
273:             onSelect={handleSelectPerson}
274:             onDelete={handleDeletePerson}
275:             saveStatus={saveStatus}
276:             pageSize={6}
277:           />
278:         </div>
279:       </div>
280: 
281:       {/* Painel Central - Modelos ODT */}
282:       <div className="flex min-h-0 flex-1 flex-col gap-3">
283:         <div className="flex flex-shrink-0 items-center justify-between">
284:           <h2 className="text-base font-semibold text-gray-900">Modelos ODT</h2>

(Showing lines 225-284 of 353. Use offset=285 to continue.)
</content>
```

---

## Assistant (Plan · GLM-5.2 · 25.7s)

_Thinking:_

I have a complete picture. The current mechanism is pagination with pageSize=6. The pagination auto-hides when pageCount<=1, and `xl:overflow-hidden` removes the scroll. The user is saying there's no way to show more people when the count exceeds the visible area.

Wait — but there IS pagination (`Pagination` component). So why is the user saying there is no alternative? Possibilities:
1. The pagination only shows if pageCount > 1, meaning >6 people. If you have 7 cards but only 6 fit... wait, 6 fit by design. With 7+, pagination shows. So it should work.
2. But the issue might be: on screens below `xl` (1280px), cards container is `overflow-y-auto`, so scroll works. But at `xl+` it's `overflow-hidden`. The `pageSize={6}` is fixed — if the actual viewport (e.g. on FullHD might have more vertical space) only fits fewer than 6 cards on smaller xl screens, the bottom card(s) get clipped with no way to reach them because overflow is hidden. Or conversely, on a small laptop, 6 cards may not all fit, and yet `xl:overflow-hidden` clips them.

Actually the real bug: the `pageSize={6}` is hardcoded. If at the user's display size only, say, 4 cards fit, then 2 cards are clipped and unreachable (overflow hidden at xl). And fewer than 7 people means pagination hides. So nothing reachable.

So the suggestions should address:
- Make overflow always scrollable (drop `xl:overflow-hidden`), OR
- Make pagination always visible / show even when pageCount might render some clipped, OR
- Add "show more / ver mais" mechanism, OR
- Compute pageSize dynamically based on container height, OR
- Keep scroll + pagination always visible.
- Adopt dynamic measurement / virtualization.
- Increase visible feedback.

Let me present concise suggestions. Plan mode is read-only — I can't edit. I should suggest changes.

Let me give clear, organized suggestions with recommendations.

Já entendi o panorama. Vou resumir o problema e sugerir mudanças.

## Diagnóstico

O painel **Cadastradas** (`src/presentation/pages/DashboardPage.tsx:265-278`) usa paginacão fixa `pageSize={6}` (`DashboardPage.tsx:276`). A pagination (`src/presentation/components/ui/Pagination.tsx:16`) **só aparece quando `pageCount > 1`**, ou seja, só com ≥7 pessoas.

O contêiner de cards (`src/presentation/components/persons/PersonList.tsx:59`) tem `overflow-y-auto xl:overflow-hidden` — acima de `xl` (≥1280px) **impede rolagem**, confiando que as 6 cards sempre cabem. Isso quebra quando:

- A janela tem altura menor (ex. notebook com ~720px): mesmo 6 cards não cabem, ficam **clampeadas** sem acesso;
- Há entre 1 e 6 pessoas extras além da janela visual: a pagination some, e nenhuma alternativa existe.

Ou: há paginação, mas ela some justamente no caso crítico (≤6 cards por página) e o usuário enxerga cards "perdidas".

## Sugestões de mudança (em ordem de preferência)

**1. Rolagem contínua + remoção do `xl:overflow-hidden`** (mínima, recomendada)
- Trocar `overflow-y-auto xl:overflow-hidden` por `overflow-y-auto` sempre em `PersonList.tsx:59`.
- Garante que qualquer card seja alcançável por rolagem, independentemente de viewport/paginação.

**2. Sempre permitir mostrar a paginação (mesmo com pageCount ≤ 1 se cards estouram)**
- Hoje `Pagination` retorna `null` quando `pageCount <= 1`. Em vez de ocultar por completo, exibir o resumo "1–N de total" sempre que `totalItems > pageSize`, e manter botões quando houver mais páginas.
- Não resolve o clipping ≤ pageSize, mas evita sumiço das setas no limiar.

**3. Botão "Ver mais" incremental** (alternativa à paginação clássica)
- Substituir a paginação por um botão "Ver mais ▾" que aumenta `pageSize` dinamicamente (ex. +5 por clique). Útil quando o usuário quer varrer a lista sem trocar de página.
- Combina bem com rolagem (item 1).

**4. pageSize dinâmico (medir altura do contêiner)**
- Usar `ResizeObserver` no contêiner de cards e calcular `pageSize = floor((containerHeight - gaps) / cardHeight)`.
- Elimina clipping e faz `Pagination` aparecer exatamente quando excede o visível. Mais complexo; recomendo só se o item 1 não bastar.

**5. Virtualização** (`@tanstack/react-virtual`)
- Adequado só para volumes muito grandes (centenas/a milhares). Para este app offline pessoal, é overkill.

## Recomendação mínima

Items **1 + 2**: manter rolagem sempre ativa e tornar a barra de paginação/explicativa sempre presente quando `totalItems > pageSize`. Isto é mudança pequena, sem novas dependências, resolve o clipping em notebooks e o sumiço das setas. Quer que euprepare o plano de implementação detalhado para 1+2, ou prefere outra combinação?

---

## User

Que substituirmos a área Cadastradas por um botão que, quando clicado, abre uma área onde é possível ver as pessoas cadastradas e pesqusiar um nome específico.

---

## Assistant (Plan · GLM-5.2 · 231.5s)

_Thinking:_

The user wants to replace the "Cadastradas" area with a button that, when clicked, opens an area where you can see the registered people and search for a specific name.

I'm in plan mode — read-only. I need to research and present a well-formed plan. Let me gather more info about the codebase to plan well.

Let me look at a few relevant files first to understand patterns:
- The full DashboardPage structure
- How modals/dialogs are done elsewhere (if any)
- Form conventions
- Search input patterns

Let me explore inparallel.

**Tool: task**

**Input:**
```json
{
  "description": "Explore modal/dialog patterns",
  "prompt": "Explore this React + TypeScript + Tailwind project at /home/jefnotebook/Programas/gerador_de_modelos to find UI conventions I'd need to reuse, so I can plan a feature change. Specifically:\n\n1. Are there any existing modals, dialogs, drawers, popovers, overlays, or any overlay-style components anywhere in the project? Search `src/` for things like \"modal\", \"dialog\", \"fixed inset\", \"z-\", \"backdrop\", \"role=\"dialog\"\", \"aria-modal\". Report any matches with file paths and line numbers.\n\n2. How is keyboard interaction / ESC / focus trapping handled (if at all)? Search for keydown listeners, useEffect with keyboard events, etc.\n\n3. Search-input patterns: any existing input fields with type=\"search\", search icons, debounce, or controlled filter inputs anywhere in `src/`. Report what's there.\n\n4. The full structure of `src/presentation/` directory tree (folder layout, components, components/ui, hooks, stores). \n\n5. List every file under `src/presentation/components/ui/` with a one-line purpose for each (read them quickly).\n\n6. The full `DashboardPage.tsx` file content (read all ~353 lines) so I can understand its layout and state.\n\n7. `usePersonStore.ts` — what selectors/actions it exposes.\n\n8. Any existing tests touching presentation components (under tests/) — even just to confirm conventions.\n\n9. Any `CONTEXT.md`, `AGENTS.md`, or similar docs/rules that govern UI/UX conventions in this project (beyond the one already provided). Also any `CLAUDE.md` / `.agents/` skills relevant to UI work (mention them by name, don't quote).\n\nDo NOT modify anything — this is research-only. Report a clean structured summary.",
  "subagent_type": "explore"
}
```

**Output:**
```
<task id="ses_09011b4f1ffeJ9D5jVouXgTodK" state="completed">
<task_result>
I have everything needed. Here is the structured summary.

# Research Summary: UI Conventions in `gerador_de_modelos`

## 1. Overlay-style components

There is exactly **one** overlay component, and it is currently **unused**:

- `src/presentation/components/ui/Modal.tsx` (48 lines)
  - L28: `<div className="fixed inset-0 z-40 flex items-center justify-center">` — outer wrapper
  - L29: `<div className="fixed inset-0 bg-black/50" onClick={onClose} />` — backdrop (click-to-close)
  - L30: `<div className="relative z-50 w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">` — panel (max-w-lg, white, rounded-lg, p-6, shadow-xl)
  - Has an X-button (inline SVG path `M6 18L18 6M6 6l12 12`, strokeWidth 2, gray hover)
  - Props: `{ open: boolean; onClose: () => void; title?: string; children: ReactNode }`
  - Returns `null` when `!open`

The only other fixed-position overlay is the toast stack:
- `src/presentation/components/ui/Toast.tsx` L40: `<div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">` — bottom-right; uses `animation-slide-in`, `rounded-md px-4 py-3 text-sm text-white shadow-lg`; colors per type: success `green-600`, error `red-600`, info `blue-600`; auto-dismissed after 4000 ms.

**No drawers, popovers, or `role="dialog"` / `aria-modal` attributes exist anywhere.** `Modal.tsx` itself is **not imported by any file in `src/`** (grep for `import.*Modal|<Modal` returned nothing) — it is dead code / an available primitive.

## 2. Keyboard interaction / ESC / focus trapping

Keyboard handling exists **only inside `Modal.tsx`**:
- L12–16: `if (e.key === 'Escape') onClose()` registered via `document.addEventListener('keydown', handleKey)`.
- L17 / L21: toggles `document.body.style.overflow = 'hidden'` / restored on cleanup (scroll lock).
- The `useEffect` dependency array is `[open, onClose]` — adds/removes the listener only when open.

No focus trapping, no `tabIndex` cycling, no `autoFocus` on mount, no restore-focus-on-close logic exists anywhere in `src/`. The only other keyboard-related reference is `tabIndex={0}` on a `PersonCard` (`src/presentation/components/persons/PersonCard.tsx` L15) for click-via-keyboard support on the card.

**Convention if you need an overlay:** model it on `Modal.tsx` — ESC closes, body scroll-lock, backdrop click closes; but you would need to add focus-trap yourself (none exists to copy).

## 3. Search / filter input patterns

**There are no search/filter inputs anywhere in `src/presentation`.** Findings:

- No `type="search"` inputs, no search icons in inputs, no controlled filter inputs in any `.tsx` presentation file.
- The only "filter" usage is an internal `Array.prototype.filter` call:
  - `DashboardPage.tsx` L160: `currentFiles.filter((f) => currentSelected.has(f.id))` (selection filtering, not user search).
  - `Toast.tsx` L22: `prev.filter((t) => t.id !== id)` (toast removal).
- The text `Pessoa`-list search by name is **plumbed through the domain/application layers but not wired to UI**:
  - `src/application/ports/IPersonRepository.ts` L12: `searchByName(query: string): Promise<Person[]>`
  - `src/application/use-cases/ManagePersonUseCase.ts` L42–46: `searchByName(query)` calls `personRepo.searchByName(query.trim())`
  - `src/infrastructure/repositories/DexiePersonRepository.ts` L81: `searchByName(query` implemented against Dexie
  - **No presentation component calls `searchByName`** — so adding a search box would require wiring it yourself.
- A debounce hook **does exist** and is ready to reuse:
  - `src/shared/hooks/useDebounce.ts` — `useDebounce<T>(value: T, delay: number): T` (12 lines; `setTimeout`/`clearTimeout` on `[value, delay]`). Note: this is a value-debounce, not a callback-debounce — pair it with a `useEffect` that fires the search when the debounced value changes.

## 4. Full structure of `src/presentation/`

```
src/presentation/
├── layouts/
│   └── AppLayout.tsx
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Toast.tsx
│   │   ├── Pagination.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── Modal.tsx
│   │   ├── Textarea.tsx
│   │   └── Spinner.tsx
│   ├── backup/
│   │   ├── BackupExportButton.tsx
│   │   └── BackupImportButton.tsx
│   ├── persons/
│   │   ├── PersonList.tsx
│   │   ├── DefaultValuesForm.tsx
│   │   ├── PersonCard.tsx
│   │   └── PersonForm.tsx
│   └── odt/
│       └── OdtFileList.tsx
├── router/
│   └── AppRouter.tsx
├── pages/
│   ├── DashboardPage.tsx
│   └── SettingsPage.tsx
├── stores/
│   ├── usePersonStore.ts
│   ├── useModelsFolderStore.ts
│   ├── useOdtStore.ts
│   └── useSettingsStore.ts
└── hooks/
    (empty — no files)
```

Note: `src/presentation/hooks/` exists as a folder but contains **no files**. The shared hooks actually live in `src/shared/hooks/` (`useAutosave.ts`, `useDebounce.ts`).

## 5. Every file under `src/presentation/components/ui/` — one-line purpose

- **`Button.tsx`** (38 lines) — Styled `<button>` with `variant` (`primary`/`secondary`/`danger`/`ghost`) and `size` (`sm`/`md`/`lg`); rounded-md, focus-ring-2 with offset, disabled opacity/cursor; spreads `...props`.
- **`Input.tsx`** (35 lines) — `forwardRef` text input with optional `label` + `error` slot; auto-derives `id` from label; blue-500 focus ring, red ring + border on error; the canonical form-field pattern to copy.
- **`Textarea.tsx`** (35 lines) — `forwardRef` textarea, same shape/styling as `Input` plus `resize-y`; the multiline sibling of `Input`.
- **`Modal.tsx`** (48 lines) — Overlay dialog primitive (ESC-close, scroll-lock, backdrop click, max-w-lg white panel); currently unused by any caller.
- **`Toast.tsx`** (51 lines) — Module-level `toast(message, type)` callable from anywhere; `ToastContainer` renders a bottom-right stack (z-50) with 4 s auto-dismiss and slide-in animation.
- **`Pagination.tsx`** (51 lines) — Prev/Next pager showing `firstIndex–lastIndex de totalItems` and `page/pageCount`; hidden when `totalItems===0 || pageCount<=1`; localized labels in Portuguese ("Anterior"/"Próximo").
- **`ProgressBar.tsx`** (41 lines) — Horizontal percentage bar, clamps 0–100, optional `label` + percent text, `variant` (`default` blue / `success` green / `error` red / `warning` yellow).
- **`Spinner.tsx`** (28 lines) — Pure-SVG spinning loader (Tailwind `animate-spin`), `size` (`sm h-4`/`md h-6`/`lg h-8`), blue-600.

## 6. `DashboardPage.tsx` — layout & state summary (353 lines, fully read)

- **Two-column layout** (`flex min-h-0 flex-1 gap-6 py-4`):
  - **Left panel** (`w-80 xl:w-96`, flex-shrink-0):
    - Header row: `<h2>Pessoas</h2>` and, only when a person is selected, an inline `<button>` "+ Nova Pessoa" (text-blue-600 hover) → `handleNewPerson` (calls `cancel()` autosave then `selectPerson(null)` — i.e., the documented **+ Nova Pessoa** transition to **Cadastrar** mode).
    - Form card (border-gray-200 bg-white p-3): renders `<PersonForm>` with `key={selectedPerson?.id ?? 'new'}`, reversing mode/`onSubmit`/`onChange` based on `selectedPerson`. Header text switches "Editar: {name}" / "Nova Pessoa".
    - List card: header titled "Cadastradas", renders `<PersonList ... pageSize={6}>` with `persons`, `selectedPersonId`, `selectedId`, `saveStatus`.
  - **Right / center panel** (`flex-1`): "Modelos ODT" header + selected-person indicator. If no active folder: a dashed-border empty-state pointing users to Settings. Otherwise: a folder-name + folder `<select>` (shown when `folders.length > 1`) + "Atualizar" refresh button (refresh SVG), then `<OdtFileList ... pageSize={8}>`.
- **Stores wired in:** `usePersonStore` (persons, selectedPersonId, loading, saveStatus, loadPersons, createPerson, updatePerson, deletePerson, selectPerson, setSaveStatus), `useOdtStore` (files, selectedIds, setFiles, removeFile, clearFiles, toggleSelected, selectAll, clearSelection), `useSettingsStore` (defaults, loadDefaults), `useModelsFolderStore` (folders, activeFolderId, loadOdtFiles, restoreFolders, setActiveFolder).
- **Autosave:** `useAutosaveCallback<PersonFormData>(...)` with default 500 ms; uses `PersonFormSchema.safeParse`; status flow `saving → saved | error` via `setSaveStatus`. `{ schedule, flush, cancel }` destructured. `handleAutosave` (passed to `PersonForm`'s `onChange` in edit mode) calls `schedule(formData)` only when `selectedPersonId` is set. `flushAndGetPerson()` flushes pending save then re-reads the person from `usePersonStore.getState()` — important before generating documents.
- **Mode logic** matches `CONTEXT.md`: `selectedPerson` derived from `persons.find(p.id===selectedPersonId)`; edit vs create decided by `selectedPerson ? 'edit' : 'create'`; on successful create, `selectPerson(person.id)` immediately switches to **Editar** mode (no manual toggle).
- **Delete** uses native `confirm('Tem certeza que deseja remover esta pessoa?')` — i.e., no custom confirm Modal is in use (confirms Modal is unused). **If you add a custom confirm dialog, this is the one `confirm()` call to replace** (`DashboardPage.tsx` L146).
- **Downloads:** `handleDownloadSingle` / `handleDownloadAll` build a `tagValueMap` via `buildTagMap(person, defaults)` (uppercased keys, person values first, defaults fill gaps) and go through `container.processOdt.execute(...)` + `container.download.*`. Toasts report per-file errors.
- **Effects:** on mount: `loadPersons()`, `loadDefaults()`, `restoreFolders().then(() => loadOdtFiles().then(setFiles))`; uses a `cancelled` flag in cleanup.

## 7. `usePersonStore.ts` — exposed selectors/actions (92 lines, Zustand)

State fields:
- `persons: Person[]`
- `selectedPersonId: string | null`
- `loading: boolean`
- `error: string | null`
- `saveStatus: Record<string, SaveStatus>` where `SaveStatus = 'idle' | 'saving' | 'saved' | 'error'`

Actions:
- `loadPersons()` — sets loading, calls `container.managePerson.listAll()`.
- `createPerson(data: PersonFormOutput): Promise<Person>` — calls use-case `create`, **prepends** new person to `persons` (newest first → relevant for search/list ordering), re-throws on failure.
- `updatePerson(id, data: Partial<PersonFormOutput>): Promise<void>` — updates via use-case, replaces the matching entry in `persons`.
- `deletePerson(id): Promise<void>` — deletes via use-case, filters it out; **clears `selectedPersonId` if the deleted one was selected** (relevant for any confirm-UI: selection automatically falls back to null/Cadastrar).
- `selectPerson(id: string | null)` — pure `set({ selectedPersonId: id })`; `null` = Cadastrar mode.
- `getSelectedPerson(): Person | null` — selector via `get()` (rarely used; DashboardPage reads `persons.find(...)` instead).
- `setSaveStatus(id, status)` — mutates the `saveStatus` map.
- `clearError()`.

Plug `usePersonStore.getState()` is used (e.g., in DashboardPage flush) for fresh reads outside the React render closure.

## 8. Existing tests touching presentation components

`tests/` tree:
```
tests/
├── fixtures/sample.odt
├── integration/
│   ├── ProcessOdtPipeline.test.ts
│   ├── DexieSettingsRepository.test.ts
│   └── DexiePersonRepository.test.ts
└── unit/domain/
    ├── TagReplacer.test.ts
    ├── BackupPayloadSchema.test.ts
    └── CPF.test.ts
```

**No tests reference the `presentation/` layer** — grep for `presentation|Modal|tsx|Render|component` in `tests/` returned no files. All tests target the domain (`TagReplacer`, `CPF`, `BackupPayloadSchema`) or integration (ODT pipeline, Dexie repositories). There are no component-rendering tests, no RTL/Testing Library usage, and no playwright/e2e tests visible. **UI behavior currently has no test coverage**, so a new feature would be the first presentation-layer test if you add one — no convention to copy beyond following the existing vitest setup (`vitest.config.ts`, `src/test-setup.ts`).

## 9. Governing docs / `.agents/` skills

Markdown docs at repo root (skipping `node_modules`):
- `/home/jefnotebook/Programas/gerador_de_modelos/CONTEXT.md` — the project glossary you already have (defines Pessoa, Cadastradas, Pessoa selecionada, Cadastrar, Editar, + Nova Pessoa, Valor padrão — note "Valor padrão / Default" wording: CONTEXT says avoid "Default"/"fallback"/"padrão"; the code however uses `defaults` as the variable name, which you'd keep internally but phrase UI as "Valor padrão").
- `/home/jefnotebook/Programas/gerador_de_modelos/README.md` — short project overview.

`.agents/skills/` directory exists with these skills (named, not quoted):
- **`domain-modeling`** — SKILL.md plus `CONTEXT-FORMAT.md`, `ADR-FORMAT.md`, `agents/openai.yaml`. Governs how domain entities/value-objects/schemas and ADRs are written. Relevant to UI work only indirectly (if your feature change touches the `Person` entity or `PersonSchema`).
- **`grill-with-docs`** — SKILL.md plus `agents/openai.yaml`. Documentation-grilling skill.

There is **no `CLAUDE.md`, no `AGENTS.md`, no dedicated UI/UX convention doc, and no `.agents/` skill specifically about frontend/Tailwind/component conventions.** The implicit UI conventions you should reuse are entirely the ones observed in `src/presentation/components/ui/*`:
- Tailwind utility-first, rounded-md / rounded-lg cards, `border-gray-200` / `bg-white` cards with `p-3`/`p-6`.
- Blue-600 primary, focus ring `focus:ring-2 focus:ring-blue-500` / `ring-offset-2`.
- Labels in `text-sm font-medium text-gray-700`; helper/empty states `text-sm text-gray-500`/`text-xs text-gray-400`; headers `text-base font-semibold text-gray-900`.
- `forwardRef` for form controls (`Input`, `Textarea`); spread `...props`; derive `id` from label.
- Errors via `text-red-700` message under field + `border-red-500 focus:ring-red-500`.
- Portuguese (pt-BR) UI copy ("Anterior"/"Próximo"/"Cadastradas"/"+ Nova Pessoa"/"Atualizar"/"Pessoa selecionada"); follow CONTEXT.md vocabulary.
- Imperative-side-channel pattern for ephemeral UI feedback (the `toast()` function + `ToastContainer`); there is no toast store — it's a module-level singleton.
- `confirm()` is currently used as the only destructive-action confirmation (a place where `Modal.tsx` could replace it if you wire it up).
</task_result>
</task>
```

---

## Assistant (Plan · GLM-5.2 · 193.8s)

_Thinking:_

Now I have a clear picture. Let me also check the IPersonRepository port and DexiePersonRepository to understand the searchByName implementation, and useDebounce to understand how to use it.

Actually I have enough. Let me plan.

The user wants: Replace the "Cadastradas" area (the card showing the list with pageSize=6) with a BUTTON that, when clicked, OPENS AN AREA where you can see the cadastradas pessoas AND search a specific name.

So the cadastrar list moves from inline to a triggered overlay (or collapsible/expanding area). With a search box.

Important constraints from CONTEXT.md vocabulary. Also note that "Cadastradas" is the panel name. The user wants to keep the Cadastradas concept but change presentation mechanic.

Now I need to decide: "opens an area" — is it a Modal (overlay centered) or a Drawer/popover inline? "área" is ambiguous. The codebase has an unused Modal primitive. I should ask the user.

Also questions:
- Should the inline panel be removed entirely or kept collapsed?
- Modal centered vs slide-in drawer vs inline expanding dropdown?
- How does the search behave — client-side filter on already-loaded `persons`, or use `searchByName` (backed by Dexie query)?
- After selecting a Person in the opened area, what happens? Should it close the area and select that Person (transition to Editar mode)?
- What about the selected person highlighting in this area?
- Does the "+ Nova Pessoa" / Pessoa selecionada workflow need to live somewhere else?

Let me ask a few clarifying questions before producing the final plan. The instructions allow asking the user questions or for opinions.

Key decisions to clarify:
1. Visual form of the "área" (Modal vs inline dropdown drawer vs dedicated push-down panel)?
2. Search behavior (client-side filter vs repository query)?
3. Behavior on click a card in the opened area (select + close vs select + keep open)?
4. Should the inline Cadastradas area be completely removed (so dashboard left panel becomes just header + form + button)?

Let me askthese.

Tenho o quadro completo. Antes de fechar o plano, preciso de algumas decisões suas — há escolhas com impacto grande na implementação e na UX.

**Tool: question**

**Input:**
```json
{
  "questions": [
    {
      "question": "Como deve ser essa \"área\" que abre ao clicar o botão?",
      "header": "Formato visual",
      "options": [
        {
          "label": "Modal centralizado",
          "description": "Reutiliza o component existente `src/presentation/components/ui/Modal.tsx` (hoje sem uso). Overlay com backdrop, ESC para fechar, scroll-lock. Centralizado, max-w-lg."
        },
        {
          "label": "Drawer lateral direito",
          "description": "Painel que desliza pela direita ocupando altura total. Novo primitive a criar. Bom para listas longas e buscar, mantém o dashboard visível ao lado."
        },
        {
          "label": "Painel expandindo inline",
          "description": "Ao clicar, o card Cadastradas se expande sobre o painel direito (Modelos ODT), sem overlay. Menos invasivo, mas pode competir por espaço com os modelos."
        },
        {
          "label": "Popover abaixo do botão",
          "description": "Menú flutuante estreito saindo do botão, fecha ao clicar fora. Leve, mas ruim para listas grandes."
        }
      ]
    },
    {
      "question": "A pesquisa por nome deve funcionar como?",
      "header": "Comportamento da busca",
      "options": [
        {
          "label": "Filtro local (client-side)",
          "description": "Filtra o array `persons` já carregado na store por `name.toLowerCase().includes(q)`. Simples, instantâneo, sem chamadas novas ao Dexie/Worker."
        },
        {
          "label": "Consulta ao repositório",
          "description": "Usar `searchByName(q)` (já existe em `IPersonRepository` / `DexiePersonRepository`) via um novo caso de uso. Mais \"correto\" arquiteturalmente, mas adiciona indirection assíncrona e ainda não há port/use-case presentation-side para isso."
        }
      ]
    },
    {
      "question": "Ao clicar num card de Pessoa dentro da área aberta, o que deve acontecer?",
      "header": "Ação ao selecionar",
      "options": [
        {
          "label": "Seleciona e fecha a área",
          "description": "Torna a pessoa clicada a Pessoa selecionada (transição para Editar) e fecha a área imediatamente. Comportamento mais direto."
        },
        {
          "label": "Seleciona e mantém aberta",
          "description": "Apenas muda a seleção; o usuário fecha manualmente (botão X, ESC, backdrop). Permite experimentar/visualizar sem perder contexto."
        },
        {
          "label": "Seleciona + botão \"Escolher\"",
          "description": "Card apenas destaca-se sem fechar; um botão explícito confirma a seleção. Seguro, porém adiciona um passo a mais."
        }
      ]
    },
    {
      "question": "O painel de Cadastradas como está hoje deve...",
      "header": "Destino do painel atual",
      "options": [
        {
          "label": "Sumir completamente do dashboard",
          "description": "Restam no painel esquerdo: o cabeçalho \"Pessoas\", + Nova Pessoa, o formulário e o novo botão (ex: \"Ver Cadastradas\"). Mais espaço para o formulário."
        },
        {
          "label": "Permanecer visível quando vazio/curto",
          "description": "Cards inline ainda aparecem se ≤ N pessoas; o botão abre a área completa só quando a lista excede o que cabe. Híbrido; mais complexo."
        }
      ]
    }
  ]
}
```

**Output:**
```
User has answered your questions: "Como deve ser essa "área" que abre ao clicar o botão?"="Drawer lateral direito", "A pesquisa por nome deve funcionar como?"="Filtro local (client-side)", "Ao clicar num card de Pessoa dentro da área aberta, o que deve acontecer?"="Seleciona e fecha a área", "O painel de Cadastradas como está hoje deve..."="Sumir completamente do dashboard". You can now continue with the user's answers in mind.
```

---

## Assistant (Plan · GLM-5.2 · 49.0s)

_Thinking:_

Good, decisions:
1. Drawer lateral direito
2. Filtro local
3. Seleciona e fecha a área
4. Sumir completamente do dashboard

Now I should present a comprehensive plan.

Let me check the relevant files to make sure my plan is accurate. I should check:
- DashboardPage.tsx full structure
- useDebounce
- IPersonRepository searchByName (probably not needed since we go client-side)

Actually since I'm in plan mode, let me just write the plan now. But I should verify a few details that affect the plan:
- The exact lines where the Cadastradas panel sits in DashboardPage.tsx (264-278) — I already have that.
- Where the left panel column ends and right column begins.
- The form structure inside the left panel.

I have enough. Let me also verify that Drawer pattern isn't already there, and check useDebounce signature.

Actually, I'd like to confirm a couple of design points in the plan:
- Adding a new component `PersonsDrawer.tsx` 
- Removing the `<div className="flex min-h-0 ...">` Cadastradas wrapper from DashboardPage and PersonList import — but maybe keep PersonList as-is and use it inside the drawer? PersonList uses Pagination internally with pageSize=6. In a drawer we want it scrollable without pagination because there's plenty of height. Let me think about whether to reuse PersonList or build the drawer's list directly with PersonCard.

PersonList has pagination built in, but in a drawer the filter+scroll is more natural. Reuse:
- Pros: reuses Pagination logic, consistent card rendering.
- Cons: pagination is awkward when filtering; a filtered list wants a single scrollable area.

Better solution: in the Drawer, render the search input + filtered persons directly with PersonCard, no pagination. Since user clicked "Seleciona e fecha", we don't need pagination. So Drawer contains: search input + list flex scrollable + cards. Reuse PersonCard only.

Now planning files:
1. NEW `src/presentation/components/persons/PersonsDrawer.tsx` — Slide-in drawer from right
2. EDIT `src/presentation/components/ui/Modal.tsx` — keep; don't touch.

Actually creating a Drawer primitive is cleaner — `src/presentation/components/ui/Drawer.tsx` — generic right-side slide in drawer. Then `PersonsDrawer` uses Drawer + search + list.

Reusable Drawer primitive analog to Modal:
- props: { open, onClose, title, side?: 'right', children, width?: string }
- backdrop (z-40), panel (z-50 fixed top-0 right-0 h-full) with bg-white shadow-xl
- ESC close, scroll lock, click backdrop closes
- slide-in animation (Tailwind `transition`)

Let me think about animations. The current Modal has no transition animations (only Toast has slide-in keyframes). I can add a simple slide-in via Tailwind's `transition-transform duration-200` and translate-x-full when closed. But Tailwind v4. Let me not over-specify; I'll note that a slide-in transition should be added but if it complicates state management, a simple appear via CSS `animate-slide-in-right` could be added to index.css.

Let me keep it simple: no enter/exit animation, just appear/disappear with `open` boolean like Modal does. Plans should mention optional animation.

Plan:

### Files to add
1. `src/presentation/components/ui/Drawer.tsx` — generic right-drawer primitive (mirror Modal conventions).

### Files to edit
2. `src/presentation/components/persons/PersonsDrawer.tsx` — NEW
   Props: { open, onClose, persons, selectedId, onSelect, onDelete, saveStatus }
   - Local `query` state + `useDebounce(query, 200)` for smooth typing
   - `filtered = query ? persons.filter(p => p.name.toLowerCase().includes(q)) : persons`
   - Render: header (title "Cadastradas" + close button), search `<Input>` (no label, with placeholder "Buscar por nome..."), scrollable list, each card wrapped → onSelect(person.id) AND onClose()
   - Loading / empty / no-match empty states
   - No pagination, just scroll

3. `src/presentation/components/persons/PersonCard.tsx` — possibly no change. Reuse as-is. It already has `aria-label`. 

4. `src/presentation/pages/DashboardPage.tsx`:
   - Remove the Cadastradas panel (lines 264-278 — the `<div className="flex min-h-0 ...>` wrapper containing the title and PersonList). 
   - Remove the `persons`, `selectedPersonId`, `saveStatus` props passing to PersonList in that spot (still needed for the drawer).
   - Decide new placement of the button: revisit header row (lines 233-244)? Currently it has "Pessoas" + "+ Nova Pessoa" button. Add a "Ver Cadastradas" button next to it (or below). Possibly: convert the header into a row with two actions: "+ Nova Pessoa" (when selected) and "Ver Cadastradas" (always, showing count badge).
   - Add state for drawer open: `const [drawerOpen, setDrawerOpen] = useState(false)`
   - Add button to open: `onClick={() => setDrawerOpen(true)}` — show disabled or hide when `persons.length === 0`?
   - Add `PersonsDrawer` element somewhere in the dashboard: render `<PersonsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} persons={persons} selectedId={selectedPersonId} onSelect={handleSelectPerson} onDelete={handleDeletePerson} saveStatus={saveStatus} />`
   - Selection flow: `handleSelectPerson` stays. It already does `selectPerson(id)`; the drawer calls it then onClose. Plan: have a `handleDrawerSelect(id) { handleSelectPerson(id); setDrawerOpen(false) }`.

5. Whether to delete `src/presentation/components/persons/PersonList.tsx`? It would become dead code. Either delete it (cleaner) or keep. I'll propose deletion since theslaughtering mention of Cadastradas now lives in PersonsDrawer. Also delete `src/presentation/components/ui/Pagination.tsx` (used only by PersonList and OdtFileList? Let me check — earlier search said DashboardPage uses pageSize=8 for ODT with OdtFileList too. Need to check if OdtFileList uses Pagination. Let me check.)

I need to confirm: does OdtFileList import Pagination? Earlier the subagent didn't say explicitly. Let me check.

Vou confirmar um detalhe antes de fechar: se `Pagination.tsx` é usado também por `OdtFileList` (o que afeta se proponho removê-lo).

**Tool: grep**

**Input:**
```json
{
  "pattern": "Pagination|PersonList",
  "path": "/home/jefnotebook/Programas/gerador_de_modelos/src"
}
```

**Output:**
```
Found 12 matches
/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/pages/DashboardPage.tsx:
  Line 7: import { PersonList } from '@presentation/components/persons/PersonList'

  Line 269:           <PersonList


/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/odt/OdtFileList.tsx:
  Line 3: import { Pagination } from '@presentation/components/ui/Pagination'

  Line 142:       <Pagination


/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Pagination.tsx:
  Line 1: interface PaginationProps {

  Line 9: export function Pagination({

  Line 15: }: PaginationProps) {


/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonList.tsx:
  Line 5: import { Pagination } from '@presentation/components/ui/Pagination'

  Line 8: interface PersonListProps {

  Line 18: export function PersonList({

  Line 26: }: PersonListProps) {

  Line 71:       <Pagination

```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/shared/hooks/useDebounce.ts"
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/shared/hooks/useDebounce.ts</path>
<type>file</type>
<content>
1: import { useState, useEffect } from 'react'
2: 
3: export function useDebounce<T>(value: T, delay: number): T {
4:   const [debounced, setDebounced] = useState(value)
5: 
6:   useEffect(() => {
7:     const timer = setTimeout(() => setDebounced(value), delay)
8:     return () => clearTimeout(timer)
9:   }, [value, delay])
10: 
11:   return debounced
12: }

(End of file - total 12 lines)
</content>
```

---

## Assistant (Plan · GLM-5.2 · 63.2s)

_Thinking:_

- Pagination is also used by OdtFileList — keep Pagination.tsx
- PersonList is only used by DashboardPage — can be deleted
- useDebounce available

Now I have everything. Let me write the final plan.

Tenho tudo. Aqui está o plano.

## Plano de implementação

### Decisões adotadas
- **Drawer lateral direito** (slide-in pela direita, altura total)
- **Busca local** (filtra `persons` em memória)
- **Selecionar + fechar** ao clicar card
- **Painel Cadastradas atual some** do dashboard

### Arquivos a criar (2)

**1. `src/presentation/components/ui/Drawer.tsx`** — primitive genérico espelhando `Modal.tsx`
- Props: `{ open: boolean; onClose: () => void; title?: string; children: ReactNode }`
- Estrutura: backdrop `fixed inset-0 z-40 bg-black/50` (click→close) + painel `fixed inset-y-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-xl`
- `useEffect` para ESC→close e scroll-lock do `body.style.overflow` (igual ao `Modal.tsx:12-21`)
- Retorna `null` quando `!open` (mesma convenção)
- Slide-in opcional via `transition-transform` (panel sempre renderiza montado quando open; sem enter/exit complexo no v1)
- Reutilizado depois por possíveis outros drawers na app

**2. `src/presentation/components/persons/PersonsDrawer.tsx`**
- Props: `{ open, onClose, persons, selectedId, onSelect, onDelete, saveStatus }`
- Estado local: `const [query, setQuery] = useState(''); const debounced = useDebounce(query, 200)`
- `const q = debounced.trim().toLowerCase()`; `filtered = q ? persons.filter(p => p.name.toLowerCase().includes(q)) : persons`
- Layout interno:
  - Header: título "Cadastradas" + botão X (consistir com `Modal.tsx`)
  - `<Input>` sem `label`, `type="search"`, `placeholder="Buscar por nome..."`, value/onChange com `query`; ícone lupa opcional (SVG inline, copiar estilo dos SVGs existentes em `DashboardPage.tsx`/`PersonCard.tsx`)
  - Área de lista `flex-1 overflow-y-auto min-h-0` com `gap-2`
  - Renderiza `filtered.map(p => <PersonCard ... onSelect={id => { onSelect(id); onClose() }} />)` — `onSelect` fecha a área
  - Estados vazios: `persons.length === 0` → "Nenhuma pessoa cadastrada."; `filtered.length === 0 && q` → "Nenhuma pessoa encontrada para \"{query}\"."
  - Sem paginação (drawer tem altura para scroll); Spinner quando `loading`
- Reusa `PersonCard.tsx` inalterado

### Arquivos a editar (1)

**3. `src/presentation/pages/DashboardPage.tsx`**
- **Remover** o bloco "Lista" `DashboardPage.tsx:264-278` (o `<div className="flex min-h-0 flex-1 ...">` com título "Cadastradas" e `<PersonList .../>`)
- **Adicionar import** `Drawer`? Não, só importa `PersonsDrawer`
- **Adicionar estado**: `const [drawerOpen, setDrawerOpen] = useState(false)`
- **Inserir botão "Ver Cadastradas"** na linha de cabeçalho `DashboardPage.tsx:233-244`. Sugestão: no mesmo `<div>` do `h2`, ao lado de "+ Nova Pessoa", um botão de texto com contador: `Ver Cadastradas ({persons.length})`. Desabilitar quando `persons.length === 0`. Provavelmente melhor reorganizar para uma pequena barra de ações:
  ```
  + Nova Pessoa     |     Ver Cadastradas (N)
  ```
- **Adicionar wrapper de seleção**: `handleDrawerSelect(id) { handleSelectPerson(id); setDrawerOpen(false) }`
- **Renderizar** `<PersonsDrawer>` no fim do JSX de retorno (irmão das duas colunas, sem afetar layout flex):
  ```
  <PersonsDrawer
    open={drawerOpen}
    onClose={() => setDrawerOpen(false)}
    persons={persons}
    selectedId={selectedPersonId}
    onSelect={handleDrawerSelect}
    onDelete={handleDeletePerson}
    saveStatus={saveStatus}
  />
  ```

### Arquivos a deletar (1)

**4. `src/presentation/components/persons/PersonList.tsx`** — fica morto: era usado apenas em DashboardPage (substituído). **Manter `Pagination.tsx`** — ainda usado por `OdtFileList.tsx:3,142`.

### Impacto no workflow / CONTEXT.md
- **+ Nova Pessoa**: inalterado (continua no cabeçalho do painel esquerdo)
- **Pessoa selecionada** ainda selecionada via `usePersonStore.selectPerson`; o mecânismo só muda de onde o usuário clica (card dentro do drawer em vez de card inline)
- Após criar uma pessoa em modo Cadastrar, a nova pessoa torna-se a Pessoa selecionada (transição para Editar) — inalterado, já vem da store. O drawer, se aberto, exibirá a nova pessoa no topo (`createPerson` faz prepend)
- Componente "Cadastradas" (em termos do CONTEXT.md) continua existindo, mas materializado como drawer

### Verificação
- O código usa **vitest** + **@testing-library/react** + **fake-indexeddb** configurados. Hoje **não há testes de presentation**. Posso (opcional) adicionar `tests/unit/presentation/PersonsDrawer.test.tsx` com RTL cobrindo: abrir, digitar, filtrar, selecionar fecha. Não há convenção anterior — seria o primeiro. Recomendo adicionar pelo menos 1-2 testes para travar o comportamento de busca/fechamento.
- **Comando para validar tudo**: `npm run lint && npm run typecheck && npm test` (a confirmar com usuário se quiser, já que scripts podem variar — ver `package.json`)

### Pontos pendentes que quero confirmar

**a)** Posição do botão "Ver Cadastradas": na mesma linha de "+ Nova Pessoa" (compacto) ou em uma linha própria entre o formulário e o fim da coluna (mais destaque)?

**b)** Devo adicionar os testes opcionais para `PersonsDrawer`, ou apenas a implementação?

**c)** Quer ícone de lupa no campo de busca, ou `type="search"` puro já basta (o navegador mostra o X nativo)?

Indique suas preferências e qual etapa do plano você gostaria que eu inicie (ou se quer o plano inteiro reescrito com outra abordagem).

---

## User

Respostas aos pontos pendentes que quero confirmar: a) botão "Ver Cadastradas" deve ser na mesma linha de "+ Nova Pessoa"; b) adicionar os testes; c) ícone de lupa.

---

## Assistant (Plan · GLM-5.2 · 5.1s)

_Thinking:_

The user has answered my pending questions. Now I'm in plan mode (read-only). I should finalize the plan with their answers incorporated and present it. Let me also check the package.json scripts to confirm validationcommands.

**Tool: bash**

**Input:**
```json
{
  "command": "node -e \"const p=require('./package.json'); console.log(JSON.stringify(p.scripts,null,2))\"",
  "workdir": "/home/jefnotebook/Programas/gerador_de_modelos"
}
```

**Output:**
```
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage",
  "typecheck": "tsc -b --noEmit"
}

```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Modal.tsx"
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Modal.tsx</path>
<type>file</type>
<content>
1: import { useEffect, type ReactNode } from 'react'
2: 
3: interface ModalProps {
4:   open: boolean
5:   onClose: () => void
6:   title?: string
7:   children: ReactNode
8: }
9: 
10: export function Modal({ open, onClose, title, children }: ModalProps) {
11:   useEffect(() => {
12:     const handleKey = (e: KeyboardEvent) => {
13:       if (e.key === 'Escape') onClose()
14:     }
15:     if (open) {
16:       document.addEventListener('keydown', handleKey)
17:       document.body.style.overflow = 'hidden'
18:     }
19:     return () => {
20:       document.removeEventListener('keydown', handleKey)
21:       document.body.style.overflow = ''
22:     }
23:   }, [open, onClose])
24: 
25:   if (!open) return null
26: 
27:   return (
28:     <div className="fixed inset-0 z-40 flex items-center justify-center">
29:       <div className="fixed inset-0 bg-black/50" onClick={onClose} />
30:       <div className="relative z-50 w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
31:         {title && (
32:           <div className="mb-4 flex items-center justify-between">
33:             <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
34:             <button
35:               onClick={onClose}
36:               className="rounded p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
37:             >
38:               <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
39:                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
40:               </svg>
41:             </button>
42:           </div>
43:         )}
44:         {children}
45:       </div>
46:     </div>
47:   )
48: }

(End of file - total 48 lines)
</content>
```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Input.tsx"
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/ui/Input.tsx</path>
<type>file</type>
<content>
1: import { type InputHTMLAttributes, forwardRef } from 'react'
2: 
3: interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
4:   label?: string
5:   error?: string
6: }
7: 
8: export const Input = forwardRef<HTMLInputElement, InputProps>(
9:   ({ label, error, className = '', id, ...props }, ref) => {
10:     const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
11: 
12:     return (
13:       <div className="flex flex-col gap-1">
14:         {label && (
15:           <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
16:             {label}
17:           </label>
18:         )}
19:         <input
20:           ref={ref}
21:           id={inputId}
22:           className={`w-full rounded-md border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
23:             error
24:               ? 'border-red-500 focus:ring-red-500'
25:               : 'border-gray-300 hover:border-gray-400'
26:           } disabled:bg-gray-100 disabled:cursor-not-allowed ${className}`}
27:           {...props}
28:         />
29:         {error && <span className="text-sm text-red-700">{error}</span>}
30:       </div>
31:     )
32:   },
33: )
34: 
35: Input.displayName = 'Input'

(End of file - total 35 lines)
</content>
```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonCard.tsx"
}
```

**Output:**
```
<path>/home/jefnotebook/Programas/gerador_de_modelos/src/presentation/components/persons/PersonCard.tsx</path>
<type>file</type>
<content>
1: import type { Person } from '@domain/entities/Person'
2: 
3: interface PersonCardProps {
4:   person: Person
5:   isSelected: boolean
6:   onSelect: (id: string) => void
7:   onDelete: (id: string) => void
8:   saveStatus?: 'idle' | 'saving' | 'saved' | 'error'
9: }
10: 
11: export function PersonCard({ person, isSelected, onSelect, onDelete, saveStatus = 'idle' }: PersonCardProps) {
12:   return (
13:     <div
14:       role="button"
15:       tabIndex={0}
16:       className={`cursor-pointer rounded-lg border p-3 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
17:         isSelected
18:           ? 'border-blue-400 bg-blue-50'
19:           : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
20:       }`}
21:       onClick={() => onSelect(person.id)}
22:       onKeyDown={(e) => {
23:         if (e.key === 'Enter' || e.key === ' ') {
24:           e.preventDefault()
25:           onSelect(person.id)
26:         }
27:       }}
28:     >
29:       <div className="flex items-start justify-between">
30:         <div className="min-w-0 flex-1">
31:           <h4 className="truncate text-sm font-medium text-gray-900">{person.name}</h4>
32:           <p className="mt-0.5 text-xs text-gray-500">{person.cpf.formatted}</p>
33:           {isSelected && saveStatus !== 'idle' && (
34:             <p className="mt-1 text-xs">
35:               {saveStatus === 'saving' && (
36:                 <span className="text-amber-700">Salvando...</span>
37:               )}
38:               {saveStatus === 'saved' && (
39:                 <span className="text-green-600">Salvo</span>
40:               )}
41:               {saveStatus === 'error' && (
42:                 <span className="text-red-700">Erro ao salvar</span>
43:               )}
44:             </p>
45:           )}
46:         </div>
47:         <div className="ml-2 flex flex-shrink-0 gap-1">
48:           <button
49:             onClick={(e) => {
50:               e.stopPropagation()
51:               onDelete(person.id)
52:             }}
53:             className="rounded p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600"
54:             title="Remover"
55:             aria-label={`Remover ${person.name}`}
56:           >
57:             <svg className="h-5 w-5" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" viewBox="0 0 24 24">
58:               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
59:             </svg>
60:           </button>
61:         </div>
62:       </div>
63:     </div>
64:   )
65: }

(End of file - total 65 lines)
</content>
```

---

## Assistant (Plan · GLM-5.2 · 67.6s)

_Thinking:_

I have all the info I need. The user's answers are confirmed. Now I'm in plan mode (read-only) so I must NOT make edits — I just present the finalized plan. Let me finalize it with the accepted answers.

Plano finalizado com suas decisões incorporadas.

## Plano de implementação — versão final

### Decisões confirmadas
- Drawer lateral direito (slide-in)
- Busca client-side (filtra `persons` em memória)
- Clicar no card → seleciona pessoa e fecha o drawer
- Painel "Cadastradas" atual some do dashboard
- Botão "Ver Cadastradas" na mesma linha de "+ Nova Pessoa"
- Testes opcionais inclusos
- Ícone de lupa no campo de busca

### Criação de arquivos (2)

**1. `src/presentation/components/ui/Drawer.tsx`** — primitive genérico espelhando `Modal.tsx`
- Props: `{ open: boolean; onClose: () => void; title?: string; children: ReactNode }`
- `useEffect` com ESC→close e `body.style.overflow = 'hidden'` (cópia de `Modal.tsx:11-23`)
- Estrutura:
  - `<div className="fixed inset-0 z-40">` wrapper
  - `<div className="fixed inset-0 bg-black/50" onClick={onClose} />` backdrop
  - `<div className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-xl">` painel
  - Header com título `<h2 className="text-lg font-semibold text-gray-900">` + botão X (SVG idêntico ao `Modal.tsx:38-40`)
  - `{children}` no corpo (`flex-1 min-h-0 overflow-y-auto`)
- Retorna `null` quando `!open` (mesma convenção de `Modal.tsx:25`)
- Animação: `transition-transform duration-200` no painel; panel sempre montado quando `open` (sem exit-animation no v1 — mantém simplicidade)

**2. `src/presentation/components/persons/PersonsDrawer.tsx`**
- Props: `{ open, onClose, persons, selectedId, onSelect, onDelete, saveStatus, loading }`
- Imports: `Drawer` (ui), `Input` (ui), `PersonCard` (persons), `Spinner` (ui), `useDebounce` (`@shared/hooks/useDebounce`)
- Estado: `const [query, setQuery] = useState(''); const debounced = useDebounce(query, 200)`
- Derivado: `const q = debounced.trim().toLowerCase()`; `const filtered = q ? persons.filter(p => p.name.toLowerCase().includes(q)) : persons`
- JSX:
  ```
  <Drawer open={open} onClose={onClose} title="Cadastradas">
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Campo de busca com lupa */}
      <div className="relative flex-shrink-0">
        <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" .../>
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar por nome..."
          className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm ..."
          aria-label="Buscar por nome"
        />
      </div>

      {/* Lista */}
      <div className="mt-3 flex flex-1 flex-col gap-2 overflow-y-auto min-h-0">
        {loading ? <Spinner/> :
         filtered.map(p => (
           <PersonCard
             key={p.id}
             person={p}
             isSelected={p.id === selectedId}
             onSelect={id => { onSelect(id); onClose() }}
             onDelete={onDelete}
             saveStatus={saveStatus[p.id] ?? 'idle'}
           />
         ))}
      </div>

      {/* Estados vazios */}
      {!loading && persons.length === 0 && <p>Nenhuma pessoa cadastrada.</p>}
      {!loading && filtered.length === 0 && q && <p>Nenhuma pessoa encontrada para "{query}".</p>}
    </div>
  </Drawer>
  ```
- `Input` não é usado aqui — o `type="search"` precisa `pl-9` para acomodar a lupa, então é um `<input>` direto com classes consistentes a `Input.tsx:22-26`

### Edição de arquivo (1)

**3. `src/presentation/pages/DashboardPage.tsx`**
- **Remover** import de `PersonList` (linha 7) e bloco inteiro `DashboardPage.tsx:264-278` (o card "Cadastradas" + `<PersonList>`).
- **Adicionar imports**: `PersonsDrawer` e `useState` (já importado? confirmar; senão adicionar).
- **Adicionar estado**: `const [drawerOpen, setDrawerOpen] = useState(false)`
- **Adicionar handler**: `const handleDrawerSelect = (id: string) => { handleSelectPerson(id); setDrawerOpen(false) }` — ou, mais simples, passar inline `onSelect={(id) => { handleSelectPerson(id); setDrawerOpen(false) }}`.
- **Modificar a linha do cabeçalho** `DashboardPage.tsx:233-244`:
  ```
  <div className="flex flex-shrink-0 items-center justify-between gap-2">
    <h2 className="text-base font-semibold text-gray-900">Pessoas</h2>
    <div className="flex items-center gap-3">
      {selectedPerson && (
        <button onClick={handleNewPerson} type="button"
          className="text-xs text-blue-600 hover:text-blue-800">
          + Nova Pessoa
        </button>
      )}
      <button
        onClick={() => setDrawerOpen(true)}
        type="button"
        disabled={persons.length === 0}
        className="text-xs text-blue-600 hover:text-blue-800 disabled:opacity-40 disabled:hover:text-blue-600"
      >
        Ver Cadastradas ({persons.length})
      </button>
    </div>
  </div>
  ```
- **Renderizar** no final do return (irmão das 2 colunas, fora do flex pai, ou dentro — ambos funcionam pois position é fixed):
  ```
  <PersonsDrawer
    open={drawerOpen}
    onClose={() => setDrawerOpen(false)}
    persons={persons}
    selectedId={selectedPersonId}
    onSelect={handleDrawerSelect}
    onDelete={handleDeletePerson}
    saveStatus={saveStatus}
    loading={personsLoading}
  />
  ```
- Observação: como o `<div className="flex min-h-0 flex-1 gap-6 py-4">` envolve as colunas, o drawer pode ser colocado como filho direto desse `<div>` ou depois dele. Recomendo depois (imediatamente antes do `</>` fragment de fechamento) para não afetar o flex layout.

### Exclusão de arquivo (1)

**4.** `src/presentation/components/persons/PersonList.tsx` — fica sem uso. **Manter** `Pagination.tsx` (ainda usado por `OdtFileList.tsx:3,142`).

### Testes (1 arquivo novo)

**5. `tests/unit/presentation/PersonsDrawer.test.tsx`** — primeiro teste de presentation da base. Convencões a estabelecer:
- Importar `{ render, screen, fireEvent }` de `@testing-library/react` e `describe/it/expect/vi` de `vitest`
- Setar `fake-indexeddb` se necessário (provavelmente não, pois o drawer só consome props puras)
- Cenários mínimos:
  1. **não renderiza nada quando `open={false}`** — `queryByText('Cadastradas')` é null
  2. **renderiza lista de cards e nome** quando `open={true}` e `persons` populado
  3. **filtra por nome ao digitar** (mock `useDebounce` delay=0 ou aguardar timer) — passar dois Persons ("João Silva", "Maria Souza"), digitar "joão", aguardar, apenas "João Silva" aparece
  4. **clicar em card chama `onSelect` com id E `onClose`** — usar `vi.fn()` para ambos; disparar `click` em `screen.getByText('João Silva').closest('[role="button"]')` (ou `getByRole('button', {name:/joão/i})` se o card expuser label)
  5. **ESC fecha o drawer** (`fireEvent.keyDown(document, {key:'Escape'})`) e chama `onClose`
  6. **estado vazio**: `persons=[]` → "Nenhuma pessoa cadastrada." aparece

Como `useDebounce` usa `setTimeout`, no teste usar `vi.useFakeTimers()` + `vi.advanceTimersByTime(200)` ou, mais simples, naturalmente `await` aguardando o timer (RTL é síncrono, então `useFakeTimers` é mais confiável). Vou opting por `vi.useFakeTimers()` no cenário de filtro.

### Validação prevista

Rodar (em qualquer ordem; encadear com `&&`):
```
npm run lint && npm run typecheck && npm test
```
Comandos confirmados em `package.json`: `lint: oxlint`, `typecheck: tsc -b --noEmit`, `test: vitest run`.

### Pontos de atenção durante a implementação

- **`bind` no `onSelect` do `PersonCard`**: o componente espera `(id: string) => void`. Em `PersonsDrawer`, passar arrow inline que chama `onSelect(id)` e `onClose()` — OK, cria nova função a cada render. Sem impacto perceptível de performance aqui.
- **States de cuidado com `useDebounce`**: o hook debounce do projeto é value-debounce. Sem `useEffect` extra; basta usar `debounced` diretamente no `filter` (redera reativa). Confere com a implementação `useDebounce.ts:3-12`.
- **Accessibility**: `PersonCard` já tem `role="button"` e `tabIndex={0}`; dentro do drawer continua acessível por Tab. O campo de busca usa `type="search"` — o navegador renderiza um botão "limpar" nativo. Com a lupa à esquerda, o `pl-9` evita sobreposição.
- **CONTEXT.md**: a definição de **Cadastradas** fala em "painel que lista todas as Pessoas já persistidas. Cada item é um card; clicá-lo torna essa Pessoa a Pessoa selecionada." O drawer mantém exatamente essa semântica — apenas muda de inline para overlay. Não há violação de terminologia; talvez valha ajustar a redação de "painel" para "drawer do painel" no futuro, mas isso é glossário, não código.
- **Modal morto hoje**: ao criarmos `Drawer`, o `Modal.tsx` permanece sem uso. Não há motivo para removê-lo (é um primitive genérico válido). Se quiser aproveitar e migrar as `confirm()` nativas de deleção para `Modal`, é escopo separado.
- **`selectedPerson` continua trazendo "+ Nova Pessoa"**: o botão "+" só aparece quando uma pessoa está selecionada; o botão "Ver Cadastradas" aparece sempre (mas desabilitado se `persons.length === 0`). Isto mantém a regra do CONTEXT.md de que + Nova Pessoa é o único mecanismo para iniciar cadastro de Pessoa adicional, e agora é acessível mesmo sem pessoa selecionada (antes precisaria selecionar alguém para abrir o painel inline).

### Resumo do fluxo de execução (na implementação)
1. Criar `Drawer.tsx`
2. Criar `PersonsDrawer.tsx` (depende de 1)
3. Editar `DashboardPage.tsx` (depende de 2): remove bloco "Cadastradas", adiciona botão, estado, renderiza `<PersonsDrawer>`
4. Deletar `PersonList.tsx` (após confirmar que DashboardPage não importa mais)
5. Criar `tests/unit/presentation/PersonsDrawer.test.tsx`
6. Rodar `npm run lint && npm run typecheck && npm test`

Pronto para executar quando você confirmar. Não farei nenhuma edição até você pedir a execução (mantendo o modo de planejamento ativo).

---

