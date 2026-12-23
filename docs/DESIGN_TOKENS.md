# Design Tokens: Crust & Co.

> Initial design direction. No interface, logo or photography assets exist yet.

## 1. Brand overview

Crust & Co. is a premium artisan pizzeria. The visual direction is **Modern Italian Editorial**: a well-set food magazine that also takes orders. Photography and type carry the personality; controls stay quiet and clear. Avoid generic food-delivery patterns such as loud badges, gradient banners and crowded card grids.

Until a logo is approved, set the name "Crust & Co." in the display typeface. Do not treat this as a logo.

## 2. Colour

### Core palette (preserve)

| Token | Name | Hex | Use |
|---|---|---|---|
| `--color-bg` | Warm Ivory | `#F4EBDD` | Page background |
| `--color-brand` | Deep Burgundy | `#6E252B` | Primary actions, headings, links |
| `--color-accent` | Olive Green | `#596348` | Secondary accent, success |
| `--color-text` | Espresso | `#292722` | Body text |
| `--color-highlight` | Golden Crust | `#D99A54` | Decorative highlight, selected fills |

### Supporting tokens (proposed extensions)

| Token | Hex | Use |
|---|---|---|
| `--color-surface` | `#FBF7EF` | Cards, inputs, text on dark fills |
| `--color-surface-sunken` | `#EADFCB` | Table headers, wells |
| `--color-text-muted` | `#5C574D` | Helper and secondary text |
| `--color-border` | `#D9CBB2` | Decorative dividers only |
| `--color-border-strong` | `#857762` | Input and control boundaries |
| `--color-brand-hover` | `#5A1E23` | Primary hover |
| `--color-brand-active` | `#49181C` | Primary pressed |
| `--color-warning-text` | `#7A4E12` | Low-stock and caution text |
| `--color-danger` | `#9B1C1C` | Errors, destructive actions |

### Contrast (calculated, WCAG formula)

| Pair | Ratio | Verdict |
|---|---|---|
| Espresso on Ivory | 12.63:1 | Any text |
| Burgundy on Ivory | 9.06:1 | Any text |
| Muted on Ivory | 6.08:1 | Any text |
| Olive on Ivory | 5.38:1 | Any text |
| Surface on Burgundy | 10.01:1 | Primary button text |
| Espresso on Golden | 6.18:1 | Any text on golden fills |
| Burgundy on Golden | 4.43:1 | **Large text only** |
| Golden on Ivory | 2.04:1 | **Never for text or essential icons** |
| Border-strong on Ivory | 3.69:1 | Meets 3:1 for control boundaries |

Burgundy and danger red are similar. Always pair errors with an icon and a message.

## 3. Typography (proposed)

| Role | Family | Fallback |
|---|---|---|
| Display and headings | Fraunces | `Georgia, serif` |
| Interface and body | Inter | `system-ui, sans-serif` |

Both are open-licensed. Verify the `₹` glyph renders correctly; set prices in Inter with tabular numerals.

| Token | Size / line height (desktop) | Mobile size | Family, weight |
|---|---|---|---|
| `display` | 56 / 64 px | 40 px | Fraunces 600 |
| `h1` | 40 / 48 px | 32 px | Fraunces 600 |
| `h2` | 32 / 40 px | 26 px | Fraunces 600 |
| `h3` | 24 / 32 px | 22 px | Fraunces 500 |
| `title` | 18 / 26 px | 18 px | Inter 600 |
| `body` | 16 / 26 px | 16 px | Inter 400 |
| `small` | 14 / 20 px | 14 px | Inter 400 |
| `caption` | 12 / 16 px | 12 px | Inter 500 |

Implement in `rem`. Keep reading lines under 75 characters. Use sentence case.

## 4. Spacing

4 px base: `1`=4, `2`=8, `3`=12, `4`=16, `6`=24, `8`=32, `12`=48, `16`=64, `24`=96 px.

- Component padding: 12–24 px.
- Section spacing: 64–96 px desktop, 48 px mobile.
- Content width: 1200 px maximum; reading width 680 px.

## 5. Radius and shadow

| Token | Value | Use |
|---|---|---|
| `radius-sm` | 2 px | Tags, table cells |
| `radius-md` | 6 px | Buttons, inputs |
| `radius-lg` | 12 px | Cards, dialogs |
| `radius-full` | 9999 px | Status dots, quantity controls |
| `shadow-none` | none | Default; use borders |
| `shadow-sm` | `0 1px 2px rgb(41 39 34 / 0.08)` | Interactive card hover |
| `shadow-md` | `0 8px 24px rgb(41 39 34 / 0.12)` | Dialogs, menus, sticky summary |

## 6. Components

### Buttons
Height 44 px (48 px for checkout), horizontal padding 20 px, `radius-md`, Inter 600.

| Variant | Default | Hover |
|---|---|---|
| Primary | Burgundy fill, surface text | `brand-hover` |
| Secondary | Transparent, 1 px olive border, olive text | Sunken fill |
| Tertiary | Burgundy text, underlined | `brand-hover` text |
| Destructive | Danger fill, surface text | Darkened 10% |

States: visible focus ring; pressed uses `brand-active`; disabled uses sunken fill with muted text; loading keeps the button width, shows a spinner and prevents repeat clicks.

### Inputs
Height 44 px, surface fill, 1 px `border-strong`, `radius-md`, 16 px text. Label always visible above; placeholder is never the label. Focus: 2 px burgundy outline with 2 px offset. Error: danger border, icon and message linked by `aria-describedby`.

### Cards
Surface fill, 1 px `border`, `radius-lg`, 24 px padding (16 px mobile), no resting shadow. Pizza photos use a 4:3 ratio. Selected ingredient cards use a 2 px burgundy border **and** a check icon.

### Navigation
- **Customer:** ivory top bar, 72 px, name at left, links at right; a menu drawer below 768 px. Active link has a burgundy underline.
- **Admin:** 240 px left sidebar with Inventory and Orders; drawer below 1024 px. Active item has a sunken fill and burgundy marker. Clearly labelled "Admin".

## 7. Responsive breakpoints

| Name | Min width | Layout |
|---|---|---|
| base | 0 | One column; design for 360 px first |
| `sm` | 640 px | Two-column option grids |
| `md` | 768 px | Full customer navigation |
| `lg` | 1024 px | Builder with side summary; admin sidebar |
| `xl` | 1280 px | Three-column catalogue |

## 8. Accessibility

- Target WCAG 2.2 AA.
- Full keyboard operation; 2 px focus ring, never removed.
- Touch targets at least 44 × 44 px.
- Never convey meaning by colour alone.
- Semantic HTML, labelled controls, alt text for meaningful images.
- Announce price and order status changes with polite live regions.
- Respect `prefers-reduced-motion`.
- Light theme only for the first version (Proposed).

## 9. Experience principles

### Customer dashboard
Lead with pizza photography and a clear "Build your pizza" action. Show any active order near the top, then pizza varieties, then history. Generous space; few competing elements.

### Admin dashboard
Same tokens, higher density. Prioritise low-stock items and orders needing attention. Use tables with right-aligned numbers, inline stock editing with explicit save, and confirmation for risky changes. Display typeface for page titles only.

### Pizza builder
Four steps: **Base → Sauce → Cheese → Vegetables**, then review. Show progress and allow going back without losing choices. The running price stays visible (side panel at `lg`, sticky bottom bar below). Single-choice steps behave as radio groups; vegetables as checkboxes. Unavailable ingredients are shown as "Out of stock" and cannot be selected.

### Order tracking
A three-step timeline: **Order Received → In Kitchen → Sent to Delivery**. Mark completed, current and upcoming steps with icon, text and colour. Show the order summary and last-updated time. If refreshing fails, keep the last known status and say it may be out of date. Never invent an estimated delivery time.

## 10. Tailwind mapping (if D-02 is approved)

Declare tokens once in `@theme` (for example `--color-brand: #6E252B;`). Components use token utilities only; no arbitrary hex or pixel values.
