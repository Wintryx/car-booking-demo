# Planned Optimizations (Scan 2026-02-06)

Zweck: Sammelstelle fuer Beobachtungen aus dem Repo-Scan gegen `readme.md`. Diese Punkte sind *nicht* zwingend, aber sollten vor Abgabe nochmals geprueft werden.

## Beobachtungen mit moeglichen Abweichungen
- Compare-Filterung: In `src/app/presentation/pages/compare/compare-page.utils.ts` wird ueber `CATEGORY_ORDER` und `CATEGORY_KEY_WHITELIST` gefiltert. Dadurch werden compare_keys/compare_categories, die im JSON vorhanden sind, bewusst ausgeblendet. Falls die Vorgabe "alle Kategorien aus compare_categories" strikt gemeint ist, waere das eine Abweichung.
- Sortierung: In `src/app/infrastructure/repositories/http-vehicle.repository.ts` wird die Fahrzeugliste immer nach `sorting` sortiert. Falls das Backend die Reihenfolge vorgibt, sollte dieser Schritt entfallen oder optional gemacht werden.
- Assets/Paths: Daten werden aus `public/api-data/response.json` geladen, Bilder liegen in `public/uploads/`. Das ist konsistent im Code, weicht aber vom Readme-Hinweis "api-data" / "api-images" ab. Falls gewuenscht, im Doku-Teil ergaenzen/angleichen.

## Performance- und Qualitaets-Notizen
- Slider-Bilder: Hauptbilder im Slider sind normale `<img>` ohne `loading="lazy"`/`decoding="async"` oder `ngSrc`. Fuer "performance best practices" waere Lazy-Loading/Optimized-Image sinnvoll.
- Compare-Layout: Compare nutzt relativ viel CSS (Sticky-Label, Tabellenlinien). Home/Checkout nutzen mehr Tailwind. Falls "Tailwind-first" konsistent sein soll, muesste Compare weiter refaktoriert werden.

## A11y/UX Hinweise
- Slider-Karten sind `role="button"` + `tabindex`, reagieren aber nur auf Klick. Fuer Tastaturbedienung waere ein `keydown` (Enter/Space) oder echte `<button>`-Struktur besser.

## Entscheidungsfragen (vor Abgabe klaeren)
- Compare: Sollen wirklich nur die whitelisted Keys erscheinen (layout-getreu), oder alle Keys aus der API (datengetreu)?
- Sortierung: Soll das Frontend sortieren oder die API-Reihenfolge 1:1 uebernehmen?
- Bildquellen: Soll das Readme bzgl. `api-images`/`uploads` aktualisiert werden, oder moechtest du die alten Ordner wieder nutzen?
