# Personal Dashboard — Project Spec
> Brainstormed with Miko 🐱🍊 | 2026-03-23

---

## Project Overview

A beautiful, warm, single-page Personal Dashboard web app. No framework, no backend, no build step. Loads instantly. Feels handcrafted and personal. Miko-themed accents are subtle but present.

---

## Widgets (6 total)

### 1. Clock — Hero Widget
- Displays both analog (SVG clock face) and digital time
- Large cell in the bento grid — the visual anchor of the page
- Shows day + date below
- Smooth second-hand animation

### 2. Weather
- Current conditions: temperature, description, weather icon
- 3-day mini forecast below
- Source: **Open-Meteo API** (free, no API key required)
- Uses `navigator.geolocation` for coordinates (cached in localStorage)
- Weather data cached 30 min in localStorage to avoid redundant fetches
- Units: user's system locale (metric/imperial toggle in settings)

### 3. Todo List
- Add, complete, delete tasks
- Tasks persisted in `localStorage`
- Completed tasks show strikethrough animation
- Micro-delight: a 🐾 paw print briefly appears when a task is completed
- Clear completed button

### 4. Daily Quote — Miko-Delivered
- Curated JSON array of ~30 quotes bundled with the app
- One quote shown per day (index derived from day-of-year, tracked in localStorage)
- Displayed with serif font for warmth
- Attribution line below
- A small `🐱` introduces the quote: *"Miko says..."*

### 5. Pomodoro Timer
- Work/break cycles (default 25/5 min, user-configurable)
- Start, pause, reset controls
- Session count for the day tracked in localStorage (resets at midnight)
- Visual ring progress indicator
- Subtle sound cue on completion (optional, toggleable)

#### Custom Work/Break Duration Settings
- ⚙️ button in the widget header toggles an inline settings panel (no modal)
- Panel has two number inputs: "Work (min)" and "Break (min)" (min=1, max=120)
- "Save" button persists settings to `localStorage` key `pomodoro_settings` (`{workMins, breakMins}`)
- On save: timer is paused if running, remaining time resets to new duration for current mode, ring resets to 0
- On load: settings are read from localStorage; falls back to 25/5 defaults

### 6. Quick Links / Bookmarks
- User-configurable list of links with icon + label
- Defaults to a few sensible placeholders (GitHub, Gmail, etc.)
- Edit mode: add/remove links
- Icons: favicons fetched via `https://www.google.com/s2/favicons?domain=...`
- Persisted in localStorage

---

## Layout: Bento Box Grid

**Approach:** CSS Grid with fixed asymmetric cells. No drag-and-drop. Layout is intentional and designed.

**Why Bento:** Asymmetric sizing makes the dashboard feel designed, not generated. The Clock deserves a hero cell. Smaller widgets cluster around it naturally.

**Rough grid (desktop, 3-col):**

```
[ CLOCK (large)    ] [ WEATHER         ]
[ CLOCK (large)    ] [ QUOTE           ]
[ TODO (tall)      ] [ POMODORO        ]
[ TODO (tall)      ] [ QUICK LINKS     ]
```

- Clock: spans 2 rows, left column
- Weather: top right
- Quote: middle right
- Todo: spans 2 rows, center column
- Pomodoro: bottom center
- Quick Links: bottom right

**Responsive:** On mobile, widgets stack in a single column in priority order (Clock → Weather → Todo → Pomodoro → Quote → Links).

---

## Tech Stack

**Vanilla JS with ES Modules. No framework, no bundler, no node_modules.**

- `index.html` — entry point, loads fonts, sets up grid
- `style.css` — all styles, CSS custom properties for theming
- `main.js` — bootstraps widgets, manages theme cycle
- `widgets/clock.js`
- `widgets/weather.js`
- `widgets/todo.js`
- `widgets/quote.js`
- `widgets/pomodoro.js`
- `widgets/links.js`
- `utils/storage.js` — thin localStorage wrapper
- `utils/time.js` — time helpers
- `data/quotes.json` — bundled quote list

**Why Vanilla:** Dashboard is a static, self-contained page. No routing, minimal cross-widget state. ES modules give us clean separation without a bundler. Loads instantly, zero dependencies, readable by anyone.

---

## Data & Persistence

| Data | Storage | Notes |
|------|---------|-------|
| Todos | `localStorage` | Array of `{id, text, done, createdAt}` |
| Quick links | `localStorage` | Array of `{id, label, url}` |
| Pomodoro count | `localStorage` | `{date, count}` — resets on new day |
| Weather cache | `localStorage` | `{data, timestamp, lat, lon}` — 30min TTL |
| Geolocation | `localStorage` | `{lat, lon}` — re-requested if stale |
| Quote index | `localStorage` | `{dayOfYear, index}` |
| Theme preference | `localStorage` | `'dark'` or `'light'` |

No backend. No user accounts. Everything lives in the browser.

---

## Visual Design

### Color Palette — Dark Mode (default)

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#0F0E17` | Page background (warm dark, not pure black) |
| `--card-bg` | `rgba(255,255,255,0.05)` | Frosted glass card base |
| `--card-border` | `rgba(255,255,255,0.08)` | Subtle card border |
| `--text-primary` | `#FFFFFE` | Headings, main content |
| `--text-secondary` | `#A7A9BE` | Subtext, labels |
| `--accent` | `#FF7A2F` | Miko orange — buttons, highlights, clock hands |
| `--accent-warm` | `#FFB347` | Warm amber — secondary accents |
| `--success` | `#2CB67D` | Completed todos, success states |

### Color Palette — Light Mode

| Token | Value |
|-------|-------|
| `--bg` | `#FAF8F5` |
| `--card-bg` | `rgba(255,255,255,0.7)` |
| `--card-border` | `rgba(0,0,0,0.06)` |
| `--text-primary` | `#0F0E17` |
| `--text-secondary` | `#6B6B7B` |

### Typography

- **UI / Clock / Headings:** `Inter` (Google Fonts) — clean, modern
- **Quote text:** `Lora` (Google Fonts) — serif, warm, literary
- Clock digits: `Inter` weight 200, large — elegant and minimal

### Card Style

```css
border-radius: 16px;
backdrop-filter: blur(10px);
-webkit-backdrop-filter: blur(10px);
background: var(--card-bg);
border: 1px solid var(--card-border);
box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
```

---

## "Wow" Factor: Time-of-Day Ambient Background

The page background is a living gradient that shifts slowly based on the actual time of day. This makes the dashboard feel *alive* — it looks genuinely different at sunrise vs. midnight.

**Gradient schedule:**

| Time | Name | Colors |
|------|------|--------|
| 00:00–05:00 | Midnight | `#0F0E17` → `#1a1030` |
| 05:00–08:00 | Dawn | `#1a1030` → `#2d1b4e` → `#6b3a7a` |
| 08:00–12:00 | Morning | `#1a2a4a` → `#2d4a7a` |
| 12:00–17:00 | Midday | `#0d1f3c` → `#1a3a5c` |
| 17:00–20:00 | Sunset | `#2d1b0e` → `#8B3A1A` → `#FF7A2F` at horizon |
| 20:00–24:00 | Dusk | `#1a0d2e` → `#0F0E17` |

Implementation: CSS custom properties updated by JS on a 60-second interval. Smooth CSS transition handles the fade. No jarring jumps — it's imperceptibly gradual.

**Sunset mode** uses the Miko orange accent as part of the gradient — a delightful coincidence that ties the branding to the environment.

### Micro-delight: Todo Completion
When a todo is marked done:
1. Strikethrough animates across the text (CSS `text-decoration` with clip-path)
2. A 🐾 paw print icon pops in and fades out (keyframe animation, 600ms)
3. Item fades slightly to `--text-secondary` color

---

## File Structure

```
personal-dashboard/
├── index.html
├── style.css
├── main.js
├── widgets/
│   ├── clock.js
│   ├── weather.js
│   ├── todo.js
│   ├── quote.js
│   ├── pomodoro.js
│   └── links.js
├── utils/
│   ├── storage.js
│   └── time.js
└── data/
    └── quotes.json
```

---

## Constraints & Non-Goals

- **No build step.** Open `index.html` in a browser and it works.
- **No login/auth.** Purely local.
- **No news feed.** Too anxiety-inducing, too complex to make beautiful.
- **No music player.** Requires OAuth, out of scope.
- **No full calendar.** Would need real API integration; pomodoro covers the productivity angle.
- **Mobile is supported** but desktop is the primary target (dashboards live on desktop screens).

---

## Implementation Order

1. `index.html` skeleton + CSS grid + base styles + color tokens
2. Ambient background time cycle
3. Clock widget
4. Todo widget (most interactive, good early test of localStorage utils)
5. Quote widget
6. Pomodoro timer
7. Weather widget (requires geolocation + API)
8. Quick links widget
9. Light mode toggle
10. Polish pass: animations, transitions, responsive breakpoints

---

*Brainstorm complete. Ready to build.*
