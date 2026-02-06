# Tailwind CSS Cheatsheet & Guide

Dieses Dokument dient als kompakte Referenz fuer die Nutzung von Tailwind CSS in diesem Projekt. Es fokussiert sich auf die Systematik und haeufig genutzte Muster.

Hinweis: Siehe auch `docs/tailwind-usage.md` fuer die vollstaendigen Links und Integrationshinweise.

## 1. Grundsyntax & Logik

Tailwind-Klassen folgen meist dem Schema:
`{modifier}:{utility}-{value}/{opacity}`

- **Utility:** Was wird geaendert? (z.B. `bg`, `text`, `p`, `m`, `flex`)
- **Value:** Welcher Wert? (z.B. `red-500`, `4`, `center`)
- **Modifier:** Wann gilt das? (z.B. `hover:`, `md:`, `dark:`)

### Arbitrary Values (Eigene Werte)
Wenn der Standard-Wert nicht passt, nutze eckige Klammern:
```html
<div class="w-[350px] top-[17px] bg-[#bada55]">...</div>
```

## 2. Responsive Design (Breakpoints)

Tailwind ist "Mobile First". Stile ohne Praefix gelten fuer alle Groessen (ab 0px).

| Praefix | Minimum Width | Beschreibung |
|--------|---------------|--------------|
| (kein) | 0px           | Standard (Mobile) |
| `sm:`  | 640px         | Kleine Tablets / grosse Handys |
| `md:`  | 768px         | Tablets (iPad hochkant) |
| `lg:`  | 1024px        | Laptops / Tablets quer |
| `xl:`  | 1280px        | Desktop Monitore |
| `2xl:` | 1536px        | Grosse Screens |

**Beispiel:**
```html
<!-- Rot auf Handy, Blau ab Tablet, Gruen ab Desktop -->
<div class="bg-red-500 md:bg-blue-500 lg:bg-green-500"></div>
```

## 3. Zustaende (States)

### Pseudo-Klassen
- `hover:` - Maus drueber
- `focus:` - Element ausgewaehlt (Input)
- `active:` - Klick gehalten
- `disabled:` - Element deaktiviert

### Gruppen-Status (`group`)
Styling eines Kind-Elements basierend auf dem Eltern-Status.
```html
<div class="group hover:bg-blue-500">
  <p class="text-black group-hover:text-white">
    Wird weiss, wenn man ueber das DIV hovert.
  </p>
</div>
```

## 4. Layout (Flexbox & Grid)

### Flexbox (`flex`)
- **Richtung:** `flex-row` (default), `flex-col`
- **Ausrichtung Hauptachse (X bei Row):** `justify-start`, `justify-center`, `justify-between`, `justify-end`
- **Ausrichtung Querachse (Y bei Row):** `items-start`, `items-center`, `items-end`, `items-stretch`
- **Wrap:** `flex-wrap`, `flex-nowrap`

**Zentrierungs-Hack:**
```html
<div class="flex items-center justify-center h-screen">Zentriert</div>
```

### Grid (`grid`)
- **Spalten:** `grid-cols-1`, `grid-cols-2`, `grid-cols-12`
- **Abstand:** `gap-4` (1rem), `gap-x-2`, `gap-y-4`
- **Span:** `col-span-2` (nimmt 2 Spalten ein)

## 5. Spacing (Padding & Margin)

Die Skala basiert meist auf **0.25rem (4px)** Schritten.

- `p-1` = 0.25rem (4px)
- `p-4` = 1rem (16px)
- `p-8` = 2rem (32px)
- `px-4` = Padding links & rechts
- `py-4` = Padding oben & unten
- `mt-4` = Margin Top
- `-mt-4` = Negativer Margin

## 6. Typografie

- **Groesse:** `text-xs`, `text-sm`, `text-base` (16px), `text-lg`, `text-xl`, `text-2xl`...
- **Gewicht:** `font-light`, `font-normal`, `font-medium`, `font-semibold`, `font-bold`
- **Farbe:** `text-gray-500`, `text-primary-600`
- **Ausrichtung:** `text-left`, `text-center`, `text-right`

## 7. Farben & Opacity

Farben folgen dem Schema `{name}-{stufe}` (50-950).
- `bg-blue-500`
- `border-red-200`
- `text-slate-800`

**Opacity aendern:**
- `bg-blue-500/50` (50% Deckkraft)
- `text-black/20`

## 8. Wichtige Helfer

- **Container:** `container mx-auto px-4` (Zentrierter Inhalt mit Padding)
- **Sichtbarkeit:** `hidden` (display: none), `block`, `invisible` (Platzhalter bleibt)
- **Groesse:** `w-full` (100%), `h-screen` (100vh), `w-1/2` (50%)
- **Rahmen:** `border`, `border-2`, `rounded`, `rounded-lg`, `rounded-full` (Kreis)

## 9. Best Practices fuer dieses Projekt

1. **Kein `@apply` Missbrauch:** Nutze Utility-Klassen direkt im HTML. Wenn sich Muster wiederholen, erstelle eine Angular Component (z.B. `<app-button>`) statt einer CSS-Klasse `.btn { @apply ... }`.
2. **Reihenfolge:** Versuche eine konsistente Reihenfolge einzuhalten (z.B. Layout -> Spacing -> Groesse -> Typo -> Farbe -> Effekte).
3. **Mobile First:** Schreibe erst den Code fuer Mobile, dann fuege `md:` oder `lg:` hinzu. Nicht umgekehrt (`max-w` vermeiden wenn moeglich).
