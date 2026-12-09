---
name: Civic Utility
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#1d4ed8'
  on-secondary: '#ffffff'
  secondary-container: '#4069f2'
  on-secondary-container: '#fffbff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#002115'
  on-tertiary-container: '#339471'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#dce1ff'
  secondary-fixed-dim: '#b7c4ff'
  on-secondary-fixed: '#001551'
  on-secondary-fixed-variant: '#0039b5'
  tertiary-fixed: '#97f5cc'
  tertiary-fixed-dim: '#7bd8b1'
  on-tertiary-fixed: '#002115'
  on-tertiary-fixed-variant: '#00513a'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.025em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: 0em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.025em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-tablet: 1.5rem
  gutter-desktop: 2rem
  margin: 1rem
  margin-tablet: 2rem
  margin-desktop: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes an ultra-clean, utilitarian, and dependable interface tailored specifically for public-sector municipal civic portals. Its core audience spans a diverse, multi-generational demographic requiring frictionless access to municipal services, permits, trash collection schedules, utility bills, and civic reporting. 

The aesthetic marries high-contrast structural minimalism with authoritative clarity:
- **Utilitarian Functionality:** Form directly follows civic function. No decorative clutter, unnecessary skeuomorphic gloss, or high-friction micro-interactions.
- **Trust & Authority:** Conveys operational stability, transparency, and institutional permanence through deep civic navies, structured layouts, and intentional whitespace.
- **Radical Accessibility:** Built from the ground up to achieve strict WCAG 2.2 AAA color contrast compliance, clear visual feedback loops, and generous 48px+ touch targets optimized for mobile web viewports.

## Colors

The palette is engineered for maximum readability in direct outdoor sunlight and low-spec mobile displays, strictly conforming to WCAG AAA contrast ratios (minimum 7:1 for body copy against primary backgrounds).

- **Primary (`#0F172A` - Civic Slate / Navy):** The foundational ink and header tone. Used for dominant headings, critical state buttons, and key navigation chrome to project stability and authority.
- **Secondary (`#1D4ED8` - Civic Blue):** The primary interactive touchpoint. Selected over standard primary blues for its compliance with AAA contrast standards against white and soft gray backgrounds. Applied to primary calls-to-action, text links, active tabs, and focused outlines.
- **Tertiary (`#047857` - Civic Emerald):** Applied strictly to affirmative civic states—resolved service tickets, validated payments, open facilities, and active permits.
- **Status Amber (`#B45309`):** Accessible warm amber for pending applications, scheduled maintenance, and non-blocking citizen advisories.
- **Status Danger (`#B91C1C`):** High-contrast red reserved exclusively for urgent alerts, service outages, overdue deadlines, and critical validation errors.
- **Neutral Canvas (`#FFFFFF` & `#F8FAFC`):** Primary card surfaces use pure `#FFFFFF` layered over an architectural canvas of `#F8FAFC` to establish soft structural contrast. Structural line dividers and borders strictly use `#CBD5E1` and `#E2E8F0`.

## Typography

Typography relies on `Inter` (with a system-ui fallback stack) to ensure instant native rendering speed across all mobile browsers without layout shift. 

Rules for typographic hierarchy:
- **Baseline Readability:** Default body copy never falls below 16px (`body-md`) on mobile input screens to prevent mobile Safari auto-zooming.
- **Tabular Figures:** Numbers in permits, account IDs, billing values, and timestamps must use `font-feature-settings: "tnum"` for aligned scanning.
- **Letter Spacing:** Headings employ subtle negative tracking to tighten display hierarchy, while small informational labels use positive tracking to maintain legibility at glanceable scale.

## Layout & Spacing

The layout is built around a mobile-first fluid grid constrained within safe, ergonomic viewport limits:
- **Mobile Grid (under 640px):** Single-column stack with `margin: 1rem` and a 4-column layout for small actions. Cards and service directories default to 100% viewport width minus outer margins.
- **Tablet Grid (640px - 1024px):** 8-column layout with `gutter-tablet: 1.5rem` and `margin-tablet: 2rem`. Service clusters split into a 2-column balanced array.
- **Desktop Grid (1024px+):** Max-width containment container set to `1200px`, utilizing a 12-column layout centered with `margin-desktop: 3rem`.

All component paddings and margins derive strictly from the 4px baseline rhythm (`0.25rem`, `0.5rem`, `1rem`, `1.5rem`, `2rem`). Interactive touch zones maintain a minimum physical height of 48px regardless of typographic sizing.

## Elevation & Depth

This system intentionally departs from heavy drop shadows and glassmorphic blurs, which diminish legibility for visually impaired citizens. Instead, visual hierarchy is articulated through **tonal separation and crisp 1px structural boundaries**:

- **Canvas Tier:** The viewport base sits on `#F8FAFC`.
- **Card & Component Tier:** Raised elements use `#FFFFFF` surfaces bordered by an explicit 1px line in `#E2E8F0` or `#CBD5E1`. 
- **Interactive State Elevation:** When an element is pressed or active, border contrast increases to `#0F172A` or `#1D4ED8` without heavy shadow projection. A minimal, single-axis ambient shadow (`0px 1px 3px rgba(15, 23, 42, 0.08)`) is permitted on floating alerts or sticky search heads to separate content during scroll.
- **Modal Overlays:** High-contrast backdrop scrims (`#0F172A` at 60% opacity) focus complete user attention on urgent confirmation dialogs.

## Shapes

The design uses a restrained, soft corner language (`roundedness: 1`) to preserve civic seriousness while remaining modern and approachable:

- **Base Components (Inputs, Buttons, Cards):** Formed with `0.25rem` (4px) or `0.5rem` (8px) corner radii. This avoids overly whimsical, hyper-rounded forms and maintains clear architectural geometry.
- **Status Badges & Chips:** Utilize slightly tighter `0.25rem` radii to mimic physical municipal tags and documentation stamps.
- **Active Focus Rings:** Clean 3px offset rings without blur, highlighting structural bounds cleanly for keyboard navigation and screen magnifiers.

## Components

### Buttons
- **Primary Action:** Solid `#0F172A` background, `#FFFFFF` text, `0.5rem` radius, min-height 48px. State hover: `#1E293B`.
- **Secondary Action:** Transparent background with an explicit 1.5px border in `#CBD5E1`, text `#0F172A`, min-height 48px. State hover: `#F1F5F9`.
- **Accent Action (Service Submission):** Solid civic blue `#1D4ED8`, text `#FFFFFF`, min-height 48px.

### Search Bar
- **Civic Quick Search:** High-visibility input field pinned prominently on service homepages. Surface `#FFFFFF`, border 1.5px `#CBD5E1`, with a high-contrast search icon and clear placeholder text (`e.g., "Pay parking ticket, renew dog license..."`). Focus state evokes a solid 2px `#1D4ED8` ring with a 2px offset.

### Service Cards
- Modular `#FFFFFF` cards with a crisp 1px `#E2E8F0` border, `0.5rem` radius, and 16px internal padding. Each card integrates a clean category label, bold title (`headline-sm`), brief description (`body-sm`), and a trailing chevron indicator.

### Segmented Tabs & Filters
- Flat, pill-style container with a `#F1F5F9` background. Selected segment is distinguished by a pure white `#FFFFFF` surface card with a subtle 1px border (`#CBD5E1`) and bold `#0F172A` typography. Unselected tabs feature `#64748B` typography.

### Status Badges & Chips
- Compact badges paired with semantic text:
  - *Active/Open:* `#ECFDF5` background, `#047857` border and text.
  - *Pending/Under Review:* `#FFFBEB` background, `#B45309` border and text.
  - *Closed/Attention Required:* `#FEF2F2` background, `#B91C1C` border and text.
- Badges must always feature an accompanying icon or text descriptor—never relying solely on color.

### Form Inputs & Checkboxes
- **Input Fields:** Minimum height 48px. Solid white background with a 1px `#CBD5E1` border. Floating or permanently visible high-contrast labels (`label-md`). 
- **Checkboxes & Radios:** Scaled to 24px x 24px touch targets. High-contrast checkmarks in `#FFFFFF` over `#1D4ED8` when selected; distinct 2px outer border in `#64748B` when unselected.