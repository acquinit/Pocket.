# Design — mobile FAB tab bar

## Intent
Replace the current mobile bottom bar with a five-column, icon-only bar whose raised center button opens three quick actions. The four primary destinations stay reachable without labels; quick capture, detailed entry, and templates move into one fan.

## Goals
- Grid: `Overview | Transactions | [center cell] | Accounts | Reports`, one icon per tab, no labels.
- Center: real button, 60px accent-gradient circle at `top:-24px`, 7px `var(--bg)` ring, `Plus` icon rotating 45° into an X on the exact `594ms linear(...)` spring.
- Fan: three 58px white circles with labels inside, translating from the button center to `(-82,-48)`, `(0,-96)`, `(82,-48)`, staggered `40ms`, opacity `0→1` over `180ms`.
- Scrim: white at 72%, fixed under the bar, fades in, tap closes; Escape closes and restores focus to the FAB.
- A11y: `aria-expanded`, `aria-controls`, actions tabbable only while open, visible focus, reduced-motion fades actions in place without travel.
- Animate transform and opacity only. No new libraries.

## Non-goals
- No desktop/sidebar change.
- No data, API, or schema change.
- No new component file or lifted state.

## Constraints
- `budget-app.tsx` is already a client component; `MobileTabBar` stays inside it.
- CSS loads through `app/layout.tsx`; mobile-notch styles are the last layer and win.
- Existing modals own their own focus restoration; the FAB must not fight it.
- No `node_modules/next/dist/docs` directory exists in the installed Next.js 16.3.4 package, so follow the current code patterns.

## Approaches
1. **Local state in `MobileTabBar` (chosen)** — open flag, button ref, and Escape effect live with the bar; three callbacks from `BudgetApp` trigger existing behaviors. Smallest diff, no parent plumbing.
2. **Lift open state to `BudgetApp`** — more control, but adds props and cross-component coordination for no benefit.
3. **New standalone component file** — cleaner boundary on paper, but adds import churn and splits tightly coupled CSS/state.

## Builder calls
- **Quick Add** opens the existing `quickOpen` modal (same calculator as before).
- **Add** calls `openForm()` for a detailed transaction.
- **Template** opens the `Templates` page via `goView('Templates')`. The page loses its old `More` entry, so this keeps it reachable on mobile. If the intent was “create template” instead, this is the one line to change.
- The `More` tab, `moreOpen` state, sheet modal, spring-notch SVG, and old separate `Add` tab are removed; the center cell belongs only to the FAB.

## Implementation outline
- Replace `MobileTabBar` props with `{tabs, onQuick, onAdd, onTemplate}`.
- Render `<div className="fab">` as grid column 3 with a `<button className="fab-button">` and `<div id="mobile-fab-actions" className="fab-actions">` holding three action buttons; set `tabIndex={open?0:-1}` and `aria-hidden={!open}` on the container while keeping it mounted for animation.
- Add `useEffect` for `Escape` that closes and refocuses `buttonRef`.
- Replace the notch CSS in `app/mobile-notch.css` with FAB/grid/scrim rules, using CSS custom properties for each action’s `--x`, `--y`, and `--i`.
## Left to the builder
- CSS variable names and exact focus-ring offsets, following the surrounding styles.
