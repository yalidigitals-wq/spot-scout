# Spot Scout — UI Design

**Source of truth:** Spot Scout spec (sections 6, 7, feature addendum). India-only app; crowd-intelligence for tourists. Guest browsing first; account needed only for voting, saving, history, notifications.

## Design system

- **Theme:** warm travel palette — sand (`#F5F1E7`) backgrounds, accent teal (`#0E7C7B`), status colors green (`#2ECC71`) / amber (`#F1C40F`) / red (`#E74C3C`) / gray (`#95A5A6`).
- **Typography:** clean sans-serif (system default / Roboto). Headings bold, body legible at small sizes (cards on a map).
- **Language:** English (beta), Hindi/regional later per roadmap.
- **Density:** map-home cards small and glanceable; detail screen scannable with status bar at top.

## Crowd indicator (used everywhere)

| Level | Color | Meaning |
|-------|-------|---------|
| Green | #2ECC71 | Low crowd |
| Amber | #F1C40F | Moderate |
| Red | #E74C3C | High / very busy |
| Gray | #95A5A6 | Unknown / stale |

Each status shows: level + last-updated time + confidence, e.g. **"Low · Updated 8 min ago · High confidence"**. Stale data → **"Unknown / Outdated"**.

---

## Wireframe 1 — Map home

**Layout:** full-screen map of India; live crowd pins (green/amber/red dots, sized by spot type) scattered across tourist spots; bottom spot card slides up when a pin is tapped.

**Elements**
- Map (Google Maps SDK for India, bounds clamped to India)
- Pins colored by live crowd level
- Bottom card (draggable, peek → expand) showing:
  - Spot name, city, state
  - Crowd pill + freshness line ("Low · Updated 8 min ago · High confidence")
  - Quick actions: "View details", "Save", "Report incorrect info"
- Top bar: search ("spot / city / state / category"), guest toggle label, notifications bell (logged-in only)
- FAB: "Add report / check in" (account required)
- Empty/guest state: same map, save/history/CTA prompts muted with "Sign in to save & vote"

**Interactions**
- Tap pin → bottom card opens for that spot
- Pull card up → navigates to Spot detail
- Search → first-class results by spot name, city, state, category, nearby location
- Red spot → "Nearby less-crowded places" chip appears on the card (2–3 alternatives by distance + category)

---

## Wireframe 2 — Spot detail

**Layout:** map header (small static map of the spot area), then a vertical scroll of cards.

**Sections (top to bottom)**
1. **Map header** — pin at spot location, radius markers for parking/fuel if known
2. **Crowd status bar** — big level pill + freshness + confidence + queue/wait estimate ("Very busy · Est. wait 45–60 min")
3. **Best time to visit** — e.g. "Best time tomorrow: 7–9 AM"; weekly mini heatmap (day/time patterns)
4. **Travel calendar chip** — today's context: public holiday / long weekend / school holiday / festival / season
5. **Weather** — current + short forecast (on-ground condition relevance)
6. **On-ground reports** — recent user reports: heavy rain, road blockage, parking full, long queues, construction, facility issues (most recent first, anonymous)
7. **Beta info cards** (Google Maps API) — entry fee, parking fee, nearby fuel stations, restaurants, stay options (chips/tiled cards)
8. **Nearby alternatives** (when spot is red or closed) — 2–3 less-crowded places by distance + category
9. **Actions** — Save (wishlist), Report incorrect info, Follow for notifications (account-gated), Share

---

## Wireframe 3 — Profile

**Layout:** single-column scroll.

**Sections**
1. Header — avatar (guest vs logged-in), name/email if logged in, "Guest browsing" badge otherwise
2. **Visited places** — list of places previously visited (visit history, account-gated; empty for guests with sign-in CTA)
3. **Saved / Wishlist** — saved spots, separate from visit history (account-gated)
4. **Alerts** — notifications for saved spots: crowd changes, closures, weather/condition changes (account-gated)
5. Settings — language (future), notifications, logout

---

## Guest vs account gating (beta rule)

| Feature | Guest | Logged in |
|---------|-------|-----------|
| Browse map, search, view crowd/trend/weather/alerts | ✅ | ✅ |
| Vote / submit crowd update | ❌ | ✅ |
| Save / wishlist | ❌ | ✅ |
| Visit history | ❌ | ✅ |
| Spot notifications / follow | ❌ | ✅ |
| Report incorrect info | ⚠️ (basic, no history) | ✅ |

---

## Next step (implementation)

Scaffold the mobile app (Expo + React Native + TypeScript) under `apps/mobile`, then build the three screens above as static components before wiring the backend.
