# Website Friesen Hötting TurnVerein (Neubau 2026)

Statische Website mit 3D-Rundgang. Kein Framework, keine fremden Server.

| Was | Wo |
|---|---|
| Texte und Zahlen mit Quellen | `src/inhalt.mjs` |
| Farben, Schrift, Gestaltung | `src/stil.css` (Variablen ganz oben) |
| Aufbau der Seiten | `scripts/bauen.mjs` |
| 3D-Halle und Figuren (Blender per Python) | `blender/welt.py`, `blender/figur.py`, bauen mit `scripts/modell.sh` |
| Haltungen und weiche Kurven, für 3D und Grafik gleich | `src/pose.js` |
| Vektorgrafiken | `src/grafiken.mjs`, Figur in `src/strich.js` |
| Scrollleiste oben | `src/laeufer.js`, Abschnitte über `data-halt` in `scripts/bauen.mjs` |
| Seitenübergänge | `src/uebergang.js` |
| Kamera, Figuren, Bewegung | `src/welt.js`, `src/figur.js` |
| Rundgang, Navigation, Formular | `src/app.js` |
| Fertige Website | `dist/` |

`npm install`, dann `node scripts/bauen.mjs`. Nach Änderungen an der Halle zusätzlich `node scripts/bilder.cjs`. Bewegungen Bild für Bild ansehen: `scripts/film.cjs`. Prüfen mit `node scripts/pruefen.cjs 390` (auch 820 und 1440). `--vorschau` beim Bauen behält Formulareingaben in der Claude-Vorschau.

## Vor der Veröffentlichung
- Turnstunden, Uhrzeiten der Erwachsenen, Adressen und Telefonnummer vom Verein bestätigen lassen
- Zustimmung der vier genannten Personen einholen
- Impressum (ZVR-Zahl, Vorstand) und Datenschutz ergänzen und prüfen lassen
- Als WordPress-Theme umsetzen und das Formular an das Plugin `starter-mitgliedsanmeldung` anbinden (Excel per E-Mail)
- Logo, endgültige Farben und Schrift einsetzen
- Sicherheitsregel (CSP) am Hosting setzen

## Protokoll
- 26.12.2026: Recherche, Plan, 3D-Halle, Rundgang mit 7 Stationen, Unterseiten, Einstieg. Geprüft im Testbrowser (Chromium) bei 390, 820 und 1440 px.
- 26.12.2026, Runde 2: Figuren, Geräte und Turnerheim neu modelliert, Bewegungen neu gebaut, mehr Auswahl je Station, Vektorgrafiken, neue Scrollleiste, eigener Übergang je Seite. Geprüft im Testbrowser (Chromium) bei 390, 820 und 1440 px.
