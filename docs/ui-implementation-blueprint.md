# UI Implementation Blueprint (Reference-Accurate)

Purpose: capture the visual analysis of the reference images and translate it into an Angular-ready layout plan.
This document complements `docs/ui-spec.md` and the readme.md requirements.

## Global Layout (All Pages)

- Header: minimal, Opel logo left/top with generous whitespace.
- Main content: centered, max-width container with large top/bottom padding.
- Footer: full-width black band with small legal text and links (Impressum | Datenschutz Richtlinie).
- Backgrounds: light blue-grey page panels behind content; card surfaces are very light grey/white.

## Visual Tokens (Approximate, tune in CSS)

- Page background: light blue-grey (approx. #D7E0E5).
- Card background: light grey/white (approx. #F2F2F2).
- Text primary: near black (#222 / #333).
- Text secondary: medium grey (#666 / #777).
- Footer: black (#0A0A0A).
- Accent yellow (CTA + 360 badge): Opel yellow (#F7FF14).

Use Tailwind for layout and spacing; add minimal custom CSS only for exact visuals.

## Data Sources

- Vehicles: `public/api-data/response.json`.
- Images: `public/uploads/` (vehicle images, Opel logo, 360 badge).

## Routing (Must Match readme.md)

- `/` -> Home
- `/compare` -> Compare
- `/checkout/:id` -> Checkout

---

# A) Home Page (Wähle dein Wunschmodell)

## Layout Anatomy

- Thin header with Opel logo.
- Wide title band: center aligned "WÄHLE DEIN WUNSCHMODELL".
- Slider area: 4 cards visible on desktop (horizontal scroll / scroll-snap).
- Pagination dots centered below cards.
- CTA link centered below: "VARIANTEN VERGLEICHEN" with down chevron.

## Card Anatomy

- Vehicle image centered on light grey card.
- Title + 1-2 line description.
- Bottom CTA strip: black bar with price text left; yellow angled CTA on right.
- Some cards show a yellow "360" overlay above the vehicle (badge driven by API).

## Angular Structure (Suggested)

- `HomePageComponent` (page shell, fetch vehicles).
- `VehicleSliderComponent` (scroll-snap wrapper + navigation).

## Behavior

- Clicking a card or CTA -> navigate to `/checkout/:id`.
- "Varianten vergleichen" -> `/compare`.
- Slider uses CSS scroll-snap; left/right arrow buttons optional when overflow exists.

---

# B) Compare Page (Vergleich)

## Layout Anatomy

- 5-column grid: 1 label column + N vehicle columns.
- Top area per vehicle: image, title, short text, "Zum Fahrzeug" button.
- Purchase row: "Online Kaufen" with price in each vehicle column.
- Comparison matrix: category headings on left, values per vehicle on right.

## Data Mapping Rules (from readme.md)

- Kategorien aus `compare_categories` und Werte aus `compare_equipments`.
- `isBinary = true` -> OK/Check nur wenn `isBinaryValue = true`.
- `isBinary = false` -> `value` anzeigen.

## Angular Structure (Suggested)

- `ComparePageComponent` (page shell, fetch vehicles).

## Behavior

- "Zum Fahrzeug" -> `/checkout/:id`.
- Table scrolls horizontally on small screens (rudimentary mobile support).

---

# C) Checkout Page (Checkout)

## Layout Anatomy

- Two columns: form left, summary right.
- Step indicator: 1/2/3 with yellow circles; step 1 active.
- Intro text + numbered steps list (1-5).
- Form section title: "DEINE DATEN".
- Inputs arranged in two-column rows where applicable.
- Checkbox: data protection.
- Primary button "Weiter" (disabled until form valid).
- Summary card: vehicle title, price, image, price breakdown.

## Form Fields (as shown)

- Anrede: Radio (Frau, Herr)
- Vorname, Nachname
- Strasse, Nr.
- PLZ, Ort
- E-Mail-Adresse
- Telefon
- Datenschutz Checkbox (required)

## Behavior (per readme.md)

- "Weiter" triggers only `console.log` of form values.
- Steps 2 and 3 are NOT implemented.

---

# Responsiveness (Rudimentary)

- Home: cards become horizontal scroll on mobile; 1-2 cards visible.
- Compare: allow horizontal scroll; label column left.
- Checkout: stack summary below form on narrow screens.

---

# SSR & Accessibility Notes

- Avoid direct `window`/`document` usage; guard if required.
- Use proper `alt` for images; buttons and links must be semantic.
- Keep templates in separate HTML/CSS files (no inline templates).
- Hydration is enabled; avoid client-only DOM mutations that cause mismatches (use `ngSkipHydration` if needed).
