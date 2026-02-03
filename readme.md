# Get Started!

Das Ziel ist es eine kleine Angular App anzulegen die folgenden Kriterien erfüllt:

- Nach Abschluss eines Kapitel soll ein Commit nach Schema `"[kapitelnummer] - [commit message]"` erfolgen.
- Grundsätzlich ist es angeraten sehr fein granular zu committen.
- Die App muss als Prod Build ohne Fehler buildbar sein.
- Allgemein gültige performance best practices sollen beachtet werden.
- Eine Mobile Darstellung kann rudimentär umgesetzt werden, sollte aber grob vorhanden sein.
- Wenn Bilder/Icons fehlen können gerne Platzhalter in Form von Text oder Emoji verwendet werden.
- Zum erstellen einer Beispiel API nutze die Daten aus `api-data/response.json`
- Eine Auswahl an beispiel Bilder finden sich in `api-images`.

## 1. Basis Setup

- App mit dem Namen `**{Initialien}-testflight**` in diesem Repo anlegen.
  - Routing: **yes**,
  - Style: **css**
  - SSR: **yes**
- Integration Tailwind
  - `https://tailwindcss.com/`

## 2. Routing

- Die App soll 3 Seiten besitzen.
  - Home: `/`
  - Vergleich `/compare`
  - Checkout `/checkout/:id`

## A. Home

- Als Slider kann Scroll Snap von Tailwind verwendet werden.
- Ein Klick auf ein Fahrzeug soll zum `Checkout Seite` weiterleiten und die Fahrzeug `id` übergeben.
- Der Link Varianten Vergleichen führt zur `Vergleich Seite`

### UI:

![Home](images/home.png)

## B. Vergleich

### UI:

- Zum Fahrzeug führt zur `Checkout Seite` und übergibt die Fahrzeug `id`.
- Die einzelnen Kategorien finden sich pro Fahrzeug unter `compare_categories`
- Ob im Vergleich ein Haken (hier kann gerne einfach 'OK' ausgeben werden) angezeigt wird, soll über die `isBinary` und `isBinaryValue` Property des Fahrzeugs gesteuert werden:
  - `isBinary` ist ein Boolean und gibt an ob die Property `isBinaryValue` gesetzt ist.
  - ist `isBinary` `false`, soll der Wert der Property `value` angezeigt werden.
    ![Vergleich](images/compare.png)

## C. Checkout

### UI:

- Das Formular soll eine Basis Validierung haben.
- Der Button `Weiter` soll lediglich einen `console.log` der Formular Daten auslösen.
- Die Schritte 2 und 3 sind **nicht** zu implementieren!
  ![Checkout](images/checkout.png)
