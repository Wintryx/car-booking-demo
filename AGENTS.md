# Agent Guide (Wintryx Testflight)

Ziel dieses Dokuments: kompakte, dauerhafte Arbeitsnotizen, damit die Assistenz in diesem Repo korrekt beraten und coden kann.

## Projektziel (aus readme.md / docs)
- Kleine Angular App als Arbeitsprobe.
- 3 Seiten mit Routing:
  - Home: `/`
  - Vergleich: `/compare`
  - Checkout: `/checkout/:id`
- UI-Vorgaben anhand der Referenzbilder in `images/`.
- Datenquelle: `api-data/response.json` (Mock-API).
- Beispielbilder: `api-images/`.
- Hinweis: Diese Asset-Ordner liegen im Repo-Root, nicht im App-Root.
  - Entscheidung: Assets nach `arne-winter-testflight/public/` kopieren (kein `angular.json`-Glob ausserhalb App-Root).
## Arbeitsumgebung
- Windows Umgebung; Befehle in PowerShell ausfuehren.

## Wichtige Vorgaben
- Keine Abweichungen vom Lastenheft (readme.md) ohne Ruecksprache.
- Nach Abschluss jedes Kapitels ein Commit nach Schema: `"[kapitelnummer] - [commit message]"`.
- Fein granular committen.
- App muss als Prod Build fehlerfrei builden.
- Performance Best Practices beachten.
- Mobile Darstellung rudimentaer vorhanden.
- Fehlende Bilder/Icons duerfen durch Platzhalter (Text/Emoji) ersetzt werden.
- Checkout: Basis-Validierung, Button "Weiter" loggt nur Formulardaten, Schritte 2+3 NICHT implementieren.

## Commit-Regeln (aus readme.md)
- Commit-Namen: `"[kapitelnummer] - [commit message]"` (exakt dieses Schema).
- Ein Commit nach Abschluss eines Kapitels; zusaetzlich fein granulare Commits innerhalb eines Kapitels.
- Kapitelnummern aus der readme ableiten (z. B. `1`, `2`, `A`, `B`, `C`).
- Beispiele: `[1] - basis setup`, `[2] - routing`, `[A] - home ui`, `[B] - compare logic`, `[C] - checkout form`.

## Git-Workflow (vereinbart)
- Feature-Branches direkt nach `main` mergen (kein `develop`), ausser explizit angefordert.
- Branch-Namen ausgeschrieben verwenden (z. B. `feature/home-ui`, `bugfix/compare-table`).

## Setup-Anforderungen
- Angular App-Name: `{Initialien}-testflight` (Initialien mit User klaeren).
- Routing: yes, Style: css, SSR: yes.
- Tailwind integrieren (https://tailwindcss.com/).
- App-Pfad: `arne-winter-testflight/` (Projekt liegt in Unterordner).
- App-Root enthaelt Angular-Dateien wie `src/`, `angular.json`, `package.json`.
  - WICHTIG: Alle Angular/npm Befehle im Unterordner ausfuehren.

## UI-Referenzen (Bilder)
- `images/home.png`, `images/compare.png`, `images/checkout.png`.
- UI-Spezifikation: `docs/ui-spec.md`.
- Hinweis: Bilder sind vorhanden, muessen fuer exakte UI-Details betrachtet werden.

## Architektur-Notizen
- DDD/SOLID Struktur: `docs/app-structure.md`.
- Tailwind Hinweise: `docs/tailwind-usage.md`.

## Datenmodell (Kurzuebersicht)
Quelle: `api-data/response.json` (Top-Level: `success`, `data`).
Aktuell sind 4 Fahrzeuge enthalten (`data.length = 4`).
Wichtige Felder pro Fahrzeug (Auszug):
- `id`, `modelText`, `description`, `priceBuy`, `priceLease`, `badges`, `images`, `imagesMain`
- Vergleich:
  - `compare_categories[]` mit `label` und `compareKeys[].key`
  - `compare_equipments[]` mit `label`, `key`, `value`, `isBinary`, `isBinaryValue`
- Logik Vergleich:
  - Wenn `isBinary` true: Haken/OK anzeigen, wenn `isBinaryValue` true (sonst leer).
  - Wenn `isBinary` false: `value` anzeigen.

## Navigations-Logik
- Home: Klick auf Fahrzeug -> `/checkout/:id`.
- Home: Link "Varianten vergleichen" -> `/compare`.
- Vergleich: Klick auf Fahrzeug -> `/checkout/:id`.

## Technische Leitlinien (Senior-Niveau)
- Struktur: klare Feature-Module oder Standalone Components; Routing sauber trennen.
- Performance: `trackBy` bei Listen, OnPush wo sinnvoll, Lazy Loading fuer Seiten.
- SSR: keine browser-only APIs ohne Guards; Hydration aktiv (mit Event Replay).
- Datenzugriff: JSON lokal als Mock-API einlesen (HttpClient + `assets/` oder direkt import), konsistent im Service.
- Styling: Tailwind nutzen; CSS nur fuer globale/komplexe Styles.
- CSS: wiederkehrende Werte (Farben/Spacing) via CSS-Variablen; Layouts responsiv anlegen.
- Architektur: DDD-orientierte Struktur, SOLID-konforme Schichten, klare Abhaengigkeiten. (User-Anforderung)
- Tests: Vitest als Test-Runner (statt default). (User-Anforderung)
- Typisierung: Angular strict types aktiv. (User-Anforderung)
- State: RxJS fuer Datastroeme, Signals fuer UI-State/Derived Data. (User-Anforderung)
- Code-Qualitaet: Linter + Prettier verwenden. (User-Anforderung)
- Dokumentation: JSDoc fuer oeffentliche Functions/Interfaces/Types (englisch) pflegen. (User-Anforderung)
- Komponenten: keine Inline-Templates; immer getrennte Dateien fuer `*.html`, `*.ts`, `*.spec.ts`.
- Styles: CSS beibehalten (keine SCSS-Abweichung).
- Styles: keine Inline-Styles; Styles in separaten `*.css` Dateien.
- Code-Qualitaet: professionell, clean, wartbar; keine Abstriche bei Zielvorgaben.
- Struktur: Barrel Files (`index.ts`) nur an Schicht-Grenzen (presentation, shared, core) verwenden; keine leeren Barrel Files.
- CSS Layering (Tailwind `@layer`) optional, nur bei Bedarf fuer globale Styles.

## Fristen
- Abgabetermin laut User: naechsten Donnerstag, 12. Februar 2026.

## Offene Punkte / Fragen vor Start
- Welche Initialien sollen im App-Namen verwendet werden?
- Sollen die Referenzbilder exakt nachgebaut werden oder nur grob?
- Darf die JSON-Datei als `assets` kopiert werden, oder direkt aus `api-data/` geladen werden?
