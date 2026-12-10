# Design System & Architecture (`DESIGN.md`)

This document defines the visual language, CSS custom properties, responsive rules, components, and content architecture for **Praveena S**'s personal portfolio. All subsequent sections (Hero, About & Roadmap, Skills, Projects, Contact) **must** use these tokens and conventions without introducing one-off hex codes, arbitrary breakpoints, or duplicate utility classes.

---

## 1. Visual Direction & Mood

- **Tone**: Dark, editorial, calm, confident, and uncluttered.
- **Hierarchy**: Large expressive serif headings paired with clean geometric body typography and generous vertical rhythm.
- **Accent Discipline**: Crimson (`--accent`) is reserved for primary actions, active indicators, section eyebrows, and subtle interactive highlights — never overused as large background fills.

---

## 2. Color System & WCAG AA Contrast

Every color lives on `:root` (dark theme default) and `[data-theme="light"]` in `css/base.css`.

### Dark Theme (`:root`, default)

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--bg` | `#02060E` | Primary page canvas |
| `--bg-elev` | `#0A0F1A` | Elevated surfaces, inputs, chips |
| `--bg-card` | `#0E1422` | Card containers |
| `--accent` | `#C50337` | Primary buttons, eyebrow rules, brand dot |
| `--accent-hover` | `#E0124A` | Primary button hover fill |
| `--accent-soft` | `rgba(197, 3, 55, 0.14)` | Subtle tint for hover states and accent chips |
| `--accent-text` | `#F44E78` | Accessible crimson text on dark surfaces |
| `--on-accent` | `#FFFFFF` | Text/icons placed on `--accent` / `--accent-hover` |
| `--text` | `#F4EFE9` | Primary foreground text |
| `--text-muted` | `#A8A29B` | Secondary copy, captions, metadata |
| `--border` | `rgba(244, 239, 233, 0.10)` | Hairline borders and dividers |
| `--border-strong` | `rgba(244, 239, 233, 0.22)` | Interactive outlines and form controls |
| `--focus-ring` | `#F44E78` | `:focus-visible` 2px outline with 2px offset |

### Light Theme (`[data-theme="light"]`)

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--bg` | `#EDE3CC` | Warm beige primary page canvas |
| `--bg-elev` | `#F4ECDA` | Elevated parchment surfaces, inputs, chips |
| `--bg-card` | `#F8F2E4` | Ivory card containers |
| `--accent` | `#C50337` | Crimson accent fill and borders |
| `--accent-hover` | `#A6022E` | Deeper crimson hover fill |
| `--accent-soft` | `rgba(197, 3, 55, 0.10)` | Subtle accent tint |
| `--accent-text` | `#B00231` | Accessible crimson text on beige/ivory |
| `--on-accent` | `#FFFFFF` | Text/icons placed on `--accent` / `--accent-hover` |
| `--text` | `#1B2140` | Deep navy primary text |
| `--text-muted` | `#484E68` | Muted navy secondary text |
| `--border` | `rgba(27, 33, 64, 0.14)` | Hairline borders and dividers |
| `--border-strong` | `rgba(27, 33, 64, 0.26)` | Interactive outlines and form controls |
| `--focus-ring` | `#C50337` | `:focus-visible` 2px outline with 2px offset |

### Verified WCAG AA Contrast Ratios (≥ 4.5:1 for body text)

- **Dark theme**:
  - `--text` (`#F4EFE9`) on `--bg` (`#02060E`): **17.75:1**
  - `--text` on `--bg-elev` (`#0A0F1A`): **16.76:1** | on `--bg-card` (`#0E1422`): **16.09:1**
  - `--text-muted` (`#A8A29B`) on `--bg`: **8.03:1** | on `--bg-elev`: **7.58:1** | on `--bg-card`: **7.27:1**
  - `--accent-text` (`#F44E78`) on `--bg`: **6.00:1** | on `--bg-card`: **5.44:1** (replaces raw `#C50337` for small text on dark surfaces, because `#C50337` on `#02060E` is 3.33:1)
  - `--on-accent` (`#FFFFFF`) on `--accent` (`#C50337`): **6.10:1** | on `--accent-hover` (`#E0124A`): **4.82:1**
- **Light theme**:
  - `--text` (`#1B2140`) on `--bg` (`#EDE3CC`): **12.30:1** | on `--bg-elev` (`#F4ECDA`): **13.34:1** | on `--bg-card` (`#F8F2E4`): **14.01:1**
  - `--text-muted` (`#484E68`) on `--bg`: **6.42:1** | on `--bg-elev`: **6.96:1** | on `--bg-card`: **7.31:1**
  - `--accent-text` (`#B00231`) on `--bg`: **5.68:1** | on `--bg-elev`: **6.17:1** | on `--bg-card`: **6.48:1**
  - `--on-accent` (`#FFFFFF`) on `--accent` (`#C50337`): **6.10:1**

> **Rule for future sections**: Never use `var(--accent)` directly for small text on dark surfaces—always use `var(--accent-text)` for foreground text and `var(--on-accent)` for text on solid crimson buttons/badges.

---

## 3. Typography

- **Display / Headings**: `--font-display: "Instrument Serif", Georgia, "Times New Roman", Times, serif;`
- **Body / UI**: `--font-body: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;`
- **Monospace**: `--font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;`

### Fluid Type Scale

| Token | Formula | Line Height |
| :--- | :--- | :--- |
| `--text-h1` | `clamp(2.75rem, 8vw + 1rem, 7rem)` | `1.05` (`--leading-heading`) |
| `--text-h2` | `clamp(2rem, 4vw + 1rem, 4rem)` | `1.05` (`--leading-heading`) |
| `--text-h3` | `clamp(1.25rem, 1vw + 1rem, 1.75rem)` | `1.15` |
| `--text-body` | `clamp(1rem, 0.25vw + 0.95rem, 1.125rem)` | `1.6` (`--leading-body`) |
| `--text-sm` | `0.875rem` | `1.5` |
| `--text-xs` | `0.75rem` | `1.3` |

---

## 4. Spacing, Container, Radii, Shadows & Motion

### Spacing Scale (4px Base)

`--space-1`: `0.25rem` (4px) · `--space-2`: `0.5rem` (8px) · `--space-3`: `0.75rem` (12px) · `--space-4`: `1rem` (16px) · `--space-5`: `1.25rem` (20px) · `--space-6`: `1.5rem` (24px) · `--space-7`: `2rem` (32px) · `--space-8`: `2.5rem` (40px) · `--space-9`: `3rem` (48px) · `--space-10`: `4rem` (64px) · `--space-11`: `5rem` (80px) · `--space-12`: `6rem` (96px).

- **Section vertical padding**: `--section-py: clamp(4rem, 10vw, 9rem)` applied via `.section`.
- **Container**: `.container` uses `width: min(100% - 2 * var(--gutter), var(--container-max))` where `--gutter: clamp(1.25rem, 4vw, 3rem)` and `--container-max: 1240px` (`1320px` at `>= 1536px`).

### Radii & Shadows

- **Radii**: `--radius-sm` (`8px`), `--radius-md` (`14px`), `--radius-lg` (`24px`), `--radius-pill` (`999px`).
- **Shadows**: `--shadow-soft`, `--shadow-elevated`, `--shadow-accent-glow` (tuned per theme).

### Motion

- **Durations**: `--duration-fast` (`200ms`), `--duration-base` (`400ms`), `--duration-slow` (`700ms`).
- **Easing**: `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables all transitions/animations and immediately reveals `[data-reveal]` blocks.
- **Scroll Reveal**: Add `data-reveal` to any block; `html.js [data-reveal]` hides it until `IntersectionObserver` adds `.is-revealed` and unobserves. If JS is disabled or fails, `.js` is absent so content remains visible.

---

## 5. Responsive Strategy (Mobile-First, `min-width` Only)

| Tier | Media Query | Target Devices |
| :--- | :--- | :--- |
| Base | *(no query)* `320px – 479px` | Small phones |
| `sm` | `@media (min-width: 480px)` | Large phones |
| `md` | `@media (min-width: 768px)` | Tablets (portrait) |
| `lg` | `@media (min-width: 1024px)` | Laptops & tablets (landscape); desktop navbar activates |
| `xl` | `@media (min-width: 1280px)` | Standard desktops |
| `2xl` | `@media (min-width: 1536px)` | Large desktops & 4K |

### Additional Environmental Queries

- **Landscape Phones**: `@media (max-height: 500px) and (orientation: landscape)` compacts `--nav-height` (`3.5rem`) and switches the mobile overlay menu into a 2-column grid.
- **Pointer / Touch**: Hover transforms and tint transitions live inside `@media (hover: hover) and (pointer: fine)`. All interactive targets maintain at least `44px × 44px` hit areas.
- **Notch / Safe Areas**: Header, mobile overlay, and footer apply `env(safe-area-inset-*)` alongside `viewport-fit=cover`.
- **Zero Horizontal Scroll**: Grid items set `min-width: 0` and containers rely on fluid widths so 320px–2560px viewports never overflow horizontally.

---

## 6. Reusable Components (`css/components.css`)

- `.btn` + `.btn--primary`, `.btn--ghost`, `.btn--sm`, `.btn--lg`
- `.chip` + `.chip--accent`
- `.card` + `.card--interactive`
- `.section-eyebrow` (uppercase tracking with leading 2rem crimson rule)
- `.section-title` (display serif `h2`)
- `.form-field`, `.form-label`, `.form-control`

---

## 7. Content Editing Guide (`js/data.js`)

All editable portfolio content lives in `window.SITE_DATA` inside `js/data.js`:
- `name`, `role`, `tagline` — top-level identity strings
- `about.paragraphs` — array of bio paragraphs
- `roadmap` — ordered stages (`step`, `title`, `status`, `summary`)
- `skills` — grouped arrays (`group`, `items`)
- `projects` — array of `{ title, description, tags, liveUrl, repoUrl }`
- `contact` — `{ email, github, linkedin }`

Future section scripts should read from `window.SITE_DATA` and render into the corresponding `<section id="...">` element in `index.html` while preserving each section's `aria-labelledby` heading.
