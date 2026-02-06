# Planned Optimizations (Scan 2026-02-06)

Zweck: Sammelstelle fuer Beobachtungen aus dem Repo-Scan gegen `readme.md`. Diese Punkte sind *nicht* zwingend, aber sollten vor Abgabe nochmals geprueft werden.

## Beobachtungen mit moeglichen Abweichungen
- Assets/Paths: Daten werden aus `public/api-data/response.json` geladen, Bilder liegen in `public/uploads/`. Das ist konsistent im Code, weicht aber vom Readme-Hinweis "api-data" / "api-images" ab. Falls gewuenscht, im Doku-Teil ergaenzen/angleichen.

## Performance- und Qualitaets-Notizen
- Slider-Bilder: Hauptbilder im Slider sind normale `<img>` ohne `loading="lazy"`/`decoding="async"` oder `ngSrc`. Fuer "performance best practices" waere Lazy-Loading/Optimized-Image sinnvoll.

## A11y/UX Hinweise
- Slider-Karten sind `role="button"` + `tabindex`, reagieren aber nur auf Klick. Fuer Tastaturbedienung waere ein `keydown` (Enter/Space) oder echte `<button>`-Struktur besser.

## Entscheidungsfragen (vor Abgabe klaeren)
- Bildquellen: Soll das Readme bzgl. `api-images`/`uploads` aktualisiert werden, oder moechtest du die alten Ordner wieder nutzen?
