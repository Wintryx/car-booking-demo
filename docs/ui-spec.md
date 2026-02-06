# UI-Markup Notizen (Referenzbilder)

Zweck: visuelle Spezifikation fuer die spaetere Umsetzung. Keine Implementation hier.

## Home (images/home.png)
- Header: sehr schmale Leiste; Opel-Logo links/zentriert; weiss.
- Titel: "WAEHLE DEIN WUNSCHMODELL" zentriert, grosse Laufweite, dunkelgrau.
- Hintergrund: helles Blaugrau; Cards auf sehr hellem Grau.
- Slider:
  - 4 Karten in einer Reihe (Scroll-Snap), links/rechts Pfeile.
  - Pagination-Dots zentriert unterhalb der Karten.
- Card-Aufbau:
  - Bild oben, darunter Titel + Kurztext.
  - Unterer Balken: schwarz mit Preistext links.
  - Rechts im Balken: gelbes, angeschraegtes CTA-Feld mit Chevron.
  - Teilweise gelbes "360" Overlay ueber dem Fahrzeugbild.
- CTA unter Slider: "VARIANTEN VERGLEICHEN" zentriert mit Chevron.
- CTA-Link: fuehrt zur Vergleich-Seite (`/compare`).
- Footer: schwarzer Block mit Links (Impressum / Datenschutz Richtlinie) und kleinem Disclaimer-Text.

## Vergleich (images/compare.png)
- Layout: linke Spalte fuer Kategorien + Labels, rechts Fahrzeugspalten.
- Top-Karten je Fahrzeug: Bild, Titel, kurzer Text, Button "Zum Fahrzeug".
- Preiszeile: Preis wird in der Zeile "Online Kaufen" dargestellt.
- Tabelle: feine horizontale Linien; Werte je Spalte.
- Binary-Features: Haken/OK; non-binary: Wertetext.

## Checkout (images/checkout.png)
- Schrittanzeige: 1/2/3 mit gelben Kreisen, Step 1 aktiv.
- Linke Spalte:
  - Intro-Text + nummerierte Liste.
  - Formular "DEINE DATEN":
    - Anrede (Radio), Vorname/Nachname, Strasse/Nr., PLZ/Ort,
      E-Mail, Telefon, Checkbox Datenschutz.
    - Button "Weiter" grau, disabled bei invalider Eingabe.
- Rechte Spalte:
  - Helles Blaugrau Panel mit weisser Karte.
  - Fahrzeugname + Preis oben, Bild, Preisaufteilung (Preis/Anzahlung/Restzahlung).
- Footer: identisch Home (schwarz, Links + Disclaimer).
