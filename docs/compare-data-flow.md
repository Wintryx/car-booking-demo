# Compare Data Flow (API -> UI)

Ziel: Dokumentiert den aktuellen Vergleichs-Ablauf, die Normalisierung und bekannte Schwachstellen.
Diese Notiz bezieht sich auf die Compare-Seite und die Daten aus `public/api-data/response.json`.

## Datenquellen und Rollen

1) compare_categories (pro Vehicle)
- Definiert, welche Keys in welcher Kategorie angezeigt werden sollen.
- Enthaelt: categoryId, label, sorting, compareKeys[].
- compareKeys liefern nur die Struktur (Key-Listen), aber keine Werte.

2) compare_equipments (pro Vehicle)
- Liefert die eigentlichen Werte.
- Enthaelt: key, label, value, isBinary, isBinaryValue.
- Fuer jede Zeile muss per key nach dem passenden compare_equipment gesucht werden.

## Aktueller Ablauf (Normalisierung)

1) Kategorie-Buckets bauen
- Alle compare_categories aller Fahrzeuge werden gemerged (Union).
- Gruppierung nach categoryId (nicht nach id).
- categoryId/keys werden getrimmt (normalizeCategoryId/normalizeKey) in Mapper + Utils.
- Label: erstes nicht-leeres label wird verwendet.
- Sorting: kleinster vorhandener sorting-Wert wird verwendet.
- Keys: alle compareKeys ueber alle Fahrzeuge vereinigen (Union).

2) Kategorie-Reihenfolge bestimmen
- Wenn irgendeine Kategorie einen sorting-Wert hat -> nach sorting sortieren.
- Sonst: Reihenfolge der Kategorien aus dem ersten Fahrzeug verwenden.
- Fallback: alphabetisch nach label (de locale, case-insensitive).

3) Key-Reihenfolge bestimmen (pro Kategorie)
- Wenn irgendein Key einen sorting-Wert hat -> nach sorting sortieren.
- Sonst: Reihenfolge der Keys aus dem ersten Fahrzeug (in dieser Kategorie) verwenden.
- Fallback: alphabetisch nach key (de locale, case-insensitive).

4) Equipment-Lookup aufbauen
- Pro Fahrzeug wird eine Map aufgebaut: vehicleId -> Map<key, CompareEquipment>.
- Keys werden dabei normalisiert (trim).
- Ziel: O(1) Zugriff statt wiederholtem find().

5) Zeilen bauen
- Fuer jeden Key wird die Zeile erzeugt.
- Label-Regel:
  a) Erstes compare_equipment.label, das gefunden wird.
  b) Fallback-Map (COMPARE_KEY_LABEL_FALLBACK in compare-labels.ts), falls kein Label vorhanden ist.
  c) Letzter Fallback: humanizeKey (snake_case -> Worte).

6) Cell-Logik je Fahrzeug
- Wenn kein compare_equipment existiert -> isPresent = false, Anzeige "-" im UI.
- Wenn isBinary = true -> OK bei isBinaryValue = true, sonst leer.
- Wenn isBinary = false -> value anzeigen (oder "-" wenn value fehlt).

7) Filter
- Zeilen werden entfernt, wenn isPresent bei allen Fahrzeugen false ist.
- Ausnahme: die Zeile "Online Kaufen" bleibt immer bestehen.
- Kategorien werden entfernt, wenn nach dem Filtern keine Zeilen uebrig sind.

## Schwachstellen / Fallstricke

1) Inkonsistente Keys
- Beispiele: "hubcaps" vs "hubcaps_x", "storage" vs "clever_storage", "color yellow" vs "citroen_yellow".
- Diese Keys werden NICHT gemerged, da die Semantik unklar ist.
- Ergebnis: evtl. mehrere Zeilen fuer aehnliche Features.

2) Inkonsistente Labels
- Labels koennen pro Fahrzeug abweichen.
- Das erste gefundene Label gewinnt, abweichende Labels anderer Fahrzeuge werden ignoriert.

3) Fehlende Eintraege
- compare_equipments fehlen oft komplett, anstatt null/false zu liefern.
- Ohne Normalisierung wuerde die Tabelle verspringen oder lueckenhaft sein.
- Der aktuelle Filter entfernt Zeilen, die in allen Fahrzeugen fehlen.

4) Kategorie-Zuordnung
- Wenn ein Key in verschiedenen Kategorien landet, wird er mehrfach angezeigt.
- Das ist ein Datenqualitaetsproblem, nicht UI-Logik.

5) Sorting nicht vorhanden
- Wenn sorting fehlt, wird die Reihenfolge aus dem ersten Fahrzeug benutzt.
- Wenn das erste Fahrzeug nicht "kanonisch" ist, kann die Reihenfolge abweichen.

6) Whitespace-Only Normalisierung
- Normalisierung entfernt nur fuehrende/trailing Spaces.
- Alias-Mapping (z.B. hubcaps vs hubcaps_x) ist bewusst nicht enthalten.

## Handlungsempfehlungen

Kurzfristig (UI-seitig, ohne API-Aenderung):
- Fallback-Map (compare-labels.ts) als Single-Source pflegen.
- Optional: Warn-Logging im Dev-Modus, wenn compareKeys existieren aber kein compare_equipment gefunden wird.
- Optional: Unit-Tests fuer Konsistenz (Labels, leere Kategorien, Filter-Regeln).

Mittelfristig (API/Domain):
- Eine kanonische Compare-Schema-Struktur bereitstellen:
  - Kategorien + Keys + Label + Sorting, getrennt vom Fahrzeug.
- Per Vehicle nur Werte liefern (key -> value / isBinary / isBinaryValue).
- Keys konsolidieren (Aliases) erst nach fachlicher Abstimmung.

Langfristig (Produktentscheidung):
- Klare Definition, ob semantisch aehnliche Keys zusammengefuehrt werden sollen.
- Definieren, ob Zeilen mit "alle false" gezeigt oder entfernt werden sollen.

## Relevante Dateien
- `src/app/presentation/pages/compare/compare-page.utils.ts`
- `src/app/presentation/pages/compare/compare-labels.ts`
- `src/app/infrastructure/mappers/vehicle.mapper.ts`
- `src/app/domain/entities/vehicle.ts`
- `src/app/infrastructure/api/vehicle-api.models.ts`
