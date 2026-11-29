# Mobile FAB Tab Bar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the mobile notch bar with an icon-only 5-column bar whose raised center button fans out Quick Add, Add, and Template actions.

**Architecture:** Keep open state in `MobileTabBar` and pass three callbacks from `BudgetApp` to existing behaviors. Replace the notch CSS with a grid/FAB/scrim layer in the last-loaded stylesheet.

**Tech Stack:** Next.js 16.3.4 App Router, React 19, TypeScript, plain CSS, lucide-react.

**Spec:** `docs/superpowers/specs/2026-11-29-mobile-fab-tab-bar-design.md`

## Global Constraints
- Grid: two tabs, wider empty center cell, two tabs; tabs are `Overview`, `Transactions`, `Accounts`, `Reports`; icons only, no labels.
- FAB: 60px accent-gradient circle, `top:-24px`, 7px `var(--bg)` ring; real `<button>` with `aria-expanded` and `aria-controls="mobile-fab-actions"`.
- Plus rotates `45deg` over `594ms linear(0, 0.457 16.7%, 0.876 33.3%, 1.008 50%, 1.02 61.1%, 1)`.
- Actions: 58px white circles, labels inside, translate from center to `(-82px,-48px)`, `(0,-96px)`, `(82px,-48px)`, 40ms stagger, opacity 0→1 over 180ms.
- Scrim: `rgba(255,255,255,.72)`, fixed under bar, fades in, tap closes; Escape closes and refocuses FAB.
- Actions tabbable only while open; animate transform and opacity only; reduced motion fades actions in place.
- No new dependencies; no desktop changes; no schema/API changes; work on `main`.

## Review Focus
- Escape while open: closes and returns focus to FAB — Task 1 static test plus browser check in Task 2.
- Closed actions must be untabbable and hidden from AT while `aria-controls` still resolves — Task 1 static test.
- 320px viewport and safe-area inset: grid and fanned circles stay on screen — Task 2 browser check.
- Reduced motion: no travel, only opacity — Task 2 CSS test plus browser check.
- Rapid action tap or scrim tap must close the fan before any modal/editor opens — Task 2 browser check.

---

### Task 1: Rebuild `MobileTabBar` and wire actions

**Files:**
- Modify: `app/budget-app.tsx:11-62`, `app/budget-app.tsx:64-72`, `app/budget-app.tsx:141-143`
- Test: `test-mobile-fab.mjs`

**Interfaces:**
- Consumes: `quickOpen`/`setQuickOpen`, `setEditor`, `setForm`, `setFormError`, `goView` already in `BudgetApp`.
- Produces: `MobileTabBar({tabs,onQuick,onAdd,onTemplate})`; four icon-only tabs; `fabOpen` local state; FAB with `aria-expanded`, `aria-controls`, `id="mobile-fab-actions"`.

- [ ] **Step 1: Write the failing test**

Create `test-mobile-fab.mjs` reading `app/budget-app.tsx` and asserting:
`aria-expanded={fabOpen}`, `aria-controls="mobile-fab-actions"`, `id="mobile-fab-actions"`, a regex for `tabIndex={fabOpen ? 0 : -1}`, `Escape`, and absence of `moreOpen` and `MobileTabItem`.

- [ ] **Step 2: Run it to verify it fails**

Run: `node test-mobile-fab.mjs`
Expected: FAIL because the current component still uses `moreOpen` and `MobileTabItem`.

- [ ] **Step 3: Implement the component**

In `app/budget-app.tsx`: reduce `MobileTabBar` props to `{tabs,onQuick,onAdd,onTemplate}`; remove notch SVG/circle, spring effect, fading icon state, and `MoreHorizontal` import. Keep a `fabOpen` boolean, `fabRef`, Escape effect that closes and refocuses the button, a scrim `<div>` before the nav, a `<div className="fab">` center cell, the FAB button, and three action buttons with `tabIndex={fabOpen?0:-1}`. Each action closes the fan then calls its callback. In `BudgetApp`, remove `moreOpen` and the More modal; pass `onQuick` that opens `quickOpen`, `onAdd={()=>openForm()}`, `onTemplate={()=>goView('Templates')}`.

- [ ] **Step 4: Run the test and type check**

Run: `node test-mobile-fab.mjs && node node_modules/typescript/bin/tsc --noEmit`
Expected: PASS and no type errors.

- [ ] **Step 5: Commit**

```bash
git add app/budget-app.tsx test-mobile-fab.mjs
git commit -m "Rebuild mobile tab bar with local FAB state"
```

### Task 2: Replace mobile-notch CSS with FAB layout and motion

**Files:**
- Modify: `app/mobile-notch.css`
- Test: `test-mobile-fab.mjs`

**Interfaces:**
- Consumes: class names and ARIA states from Task 1: `.fab-scrim`, `.mobile-nav`, `.fab`, `.fab-button`, `.fab-icon`, `.fab-actions`, `.fab-action`; CSS vars `--x`, `--y`, `--i` set inline on each action.
- Produces: final mobile bar styles; no new class names.

- [ ] **Step 1: Extend the failing test**

Add assertions to `test-mobile-fab.mjs` against `app/mobile-notch.css` for: `grid-template-columns`, `top:-24px`, `width:60px`, `border:7px solid var(--bg)`, the full easing string, `-82px`, `-48px`, `-96px`, `82px`, `58px`, `rgba(255,255,255,.72)`, `translate(var(--x), var(--y))`, and `prefers-reduced-motion`.

- [ ] **Step 2: Run it to verify it fails**

Run: `node test-mobile-fab.mjs`
Expected: FAIL on the CSS assertions.

- [ ] **Step 3: Replace the stylesheet**

Replace `app/mobile-notch.css` with a single `@media(max-width:850px)` block. Use a fixed `.mobile-nav` grid (`repeat(2,minmax(0,1fr)) minmax(72px,1.35fr) repeat(2,minmax(0,1fr))`), icon-only `.mobile-tab` buttons with `aria-label`, a 7px-ringed `.fab-button`, `.fab-actions` with staggered action transforms, `.fab-scrim` at 39 z-index under the 40 z-index bar, and a reduced-motion block that holds actions at their destination transforms with opacity-only transitions.

- [ ] **Step 4: Run static, type, and build checks**

Run: `node test-mobile-fab.mjs && node node_modules/typescript/bin/tsc --noEmit && npm.cmd run build`
Expected: PASS, no type errors, successful production build.

- [ ] **Step 5: Verify in the browser**

Start `npm.cmd run dev`, open the app at 390px then 320px, and verify: four icons with no labels; FAB ring; open shows the three circles on the arc and plus rotates to X; scrim tap, Escape, and each action close the fan; Escape returns focus to the FAB; closed actions are not tabbable; reduced-motion shows circles at final positions with no travel; console errors empty. Stop the dev server.

- [ ] **Step 6: Commit**

```bash
git add app/mobile-notch.css test-mobile-fab.mjs
git commit -m "Style mobile FAB tab bar and fan animation"
```
