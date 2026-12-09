---
name: CRUST.
theme: editorial-contrast
colors:
  primary: "#111111"
  warmSand: "#F4EFE6"
  navSurface: "#F4EFE6"
  deepOlive: "#18291B"
  matteObsidian: "#111111"
  inkDark: "#111111"
  inkDarkMuted: "#4A463F"
  inkLight: "#F4EFE6"
  inkLightMuted: "#C5C0B6"
  focusLight: "#8E5B0E"
  focusDark: "#E8B85A"
  error: "#B83227"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "4.4rem"
    fontWeight: 700
    lineHeight: 0.94
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  small:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.12em"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
rounded:
  sm: "8px"
  md: "14px"
  lg: "20px"
  pill: "9999px"
---

# CRUST. Design System

## 1. Visual Theme & Atmosphere

CRUST. is a clean, four-chapter `100vh` editorial scroll showcase with zero background clutter, snappy GPU-accelerated ingredient drop-in transitions, a live bottom-left Layer HUD, and a dedicated full-screen Matte Obsidian (`#111111`) layer inspection view opened from Section 4.

- **Clean Canvas Chapters (`100vh` each)**: Warm Sand (`#F4EFE6`) -> Deep Olive (`#18291B`) -> Matte Obsidian (`#111111`) -> Warm Sand (`#F4EFE6`). No background watermark numbers.
- **Asset Registration**: Preserves the exact four `768x1024` zero-offset transparent PNGs (`images/bottom-bun.png`, `images/lettuce.png`, `images/patty.png`, `images/top-bun.png`).

## 2. Color Palette & Roles

| Role | Name | Hex / Value | Usage | Contrast |
| :--- | :--- | :--- | :--- | :--- |
| Chapter 01 & 04 Canvas | Warm Sand | `#F4EFE6` | Opening base chapter & closing finished build chapter | Light canvas |
| Translucent Navbar | Frosted Sand | `rgba(244, 239, 230, 0.78)` | Fixed `60px` header with `backdrop-filter: blur(12px)` | Crisp separation |
| Chapter 02 Canvas | Deep Olive | `#18291B` | Cold snap greens chapter | Dark botanical canvas |
| Chapter 03 & Inspect Canvas | Matte Obsidian | `#111111` | Seared/Melted chapter and dedicated full-screen Inspect Layers view | Dark studio canvas |
| Primary Dark Ink | Matte Obsidian | `#111111` | Headlines, body text, and primary CTA fills on Warm Sand | 16.5:1 vs `#F4EFE6` |
| Muted Dark Ink | Roasted Umber | `#4A463F` | Subtext, chapter eyebrows, and nav links on Warm Sand | 8.1:1 vs `#F4EFE6` |
| Primary Light Ink | Warm Sand | `#F4EFE6` | Headlines, Inspect callouts, and Layer HUD on dark canvases | 13.7:1 vs `#18291B`, 16.5:1 vs `#111111` |
| Muted Light Ink | Soft Linen | `#C5C0B6` | Subtext and eyebrows on dark chapters | 8.8:1 vs `#18291B` |
| Focus Ring (Light BG) | Deep Amber | `#8E5B0E` | Keyboard focus ring on Warm Sand & modals | 5.3:1 vs `#F4EFE6` |
| Focus Ring (Dark BG) | Warm Gold | `#E8B85A` | Keyboard focus ring on Olive, Obsidian & Inspect view | 9.2:1+ vs `#18291B` |
| Control Border | Obsidian Wire | `rgba(17, 17, 17, 0.52)` | Form controls and outline pill buttons | 3.8:1+ (AA Non-text) |

## 3. Typography Rules

- **Font Families (2 families max)**:
  - Display & Editorial Serif: `'Playfair Display', Georgia, serif` (bold `700`/`800` for `"CRUST."` logo, giant chapter headlines, and split `"SEARED"` / `"MELTED"`).
  - Body & UI Sans: `'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif` (`400`/`500`/`600`/`700`, `tabular-nums` for Layer HUD, prices, and quantities).
- **Scale Discipline (strict 3 body sizes, nothing under `13px` above the fold)**:
  - Display Headlines & Brand Logo (exempt): `clamp(2.4rem, 4.4vw, 4.4rem)` headlines, `1.5rem` serif `CRUST.` wordmark.
  - `--text-heading`: `1.5rem` (`24px`), serif `700` (modal titles).
  - `--text-body`: `1rem` (`16px`), sans `400`/`600` (subtext, specs, primary buttons, form fields).
  - `--text-sm`: `0.8125rem` (`13px`), sans `600` (eyebrows, Layer HUD, nav links, Inspect callouts, helper text).

## 4. Snappy GPU Motion & Dedicated Inspect View

- **IntersectionObserver Chapter Triggers (Zero Sluggish Scrubbing)**:
  - All 4 sections are `100vh` (`100dvh`). Entering a chapter triggers crisp GPU-only `transform` and `opacity` transitions (`will-change: transform, opacity`).
  - **Layer Drop Physics**: `0.42s`–`0.45s cubic-bezier(0.22, 1, 0.36, 1)` rapid weighty drop-in followed immediately by a compositor-thread landing squash-and-bounce (`scaleY: 0.96 -> 1.0`, `translateY: +5px -> 0`) and floor shadow pulse.
  - **Chapter 03 Sequence**: `0.0s` patty drop (`0.45s cubic-bezier(0.22, 1, 0.36, 1)`) + landing bounce; `0.35s` center-out hairlines shoot outward (`0.35s ease-out`) and `SEARED` / `MELTED` slide in sharply.
- **Dedicated Full-Screen Inspect Layers View (`#111111`)**:
  - Section 4 keeps the burger strictly assembled in the center with a single pill button `"Inspect Layers ↗"` underneath.
  - Clicking opens a full-screen top-layer `#111111` native `<dialog>` hiding all Section 4 text and nav chrome, smoothly exploding all 4 PNGs vertically with crisp white pointer lines and labels (`SESAME CROWN`, `195°C SEAR + CHEDDAR`, `COLD CRISP GREENS`, `TOASTED BASE`), plus a bottom `"← Back"` pill button.
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: Replaces drop travel, bounce, and 3D tilt with brief opacity cross-fades while keeping every chapter, Layer HUD state, and the Inspect Layers view immediately usable.
