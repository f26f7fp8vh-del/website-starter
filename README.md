# Website-Starter

Wiederverwendbares WordPress-System für hochwertige Websites, die schnell entstehen und von Laien im normalen WordPress-Editor gepflegt werden können. Erstes Projekt: **Friesen Hötting TurnVerein (tvfh.at)**.

## Aufbau

| Ordner | Was es ist | Wiederverwendbar? |
|---|---|---|
| `themes/starter-2` | **Aktuell.** Basis-Block-Theme v2: Design-Tokens, Scroll-Läufer, Laufband, Statement-Effekt, 3D-Karten, 3D-Szenen mit three.js | ja, für jedes Projekt |
| `themes/tvfh-2` | **Aktuell.** Kind-Theme „TVFH 2 – Zeitung“ (benötigt `starter-2`) | Vorlage für das nächste Projekt |
| `themes/starter`, `themes/tvfh` | Erste Version (v0.1), unverändert aufbewahrt | – |
| `plugins/starter-mitgliedsanmeldung` | Anmeldeformular, das jede Anmeldung als Excel-Datei per E-Mail verschickt | ja |

Alles ist Standard-WordPress (Block-Theme, Website-Editor). Es gibt keinen Page-Builder und keine Kauf-Plugins, und es werden keine externen Server (Google Fonts, CDNs) geladen.

## Auf dem Hosting installieren

1. `bin/build-zips.sh` ausführen (oder die ZIPs aus dem Projektordner nehmen).
2. In WordPress: **Design → Themes → Hochladen**: zuerst `starter-2.zip`, dann `tvfh-2.zip`. Danach **TVFH 2 – Zeitung** aktivieren.
3. **Plugins → Installieren → Hochladen**: `starter-mitgliedsanmeldung.zip` und aktivieren.
4. Beim ersten Öffnen des Dashboards werden automatisch alle Seiten und das Hauptmenü angelegt. Bestehende Seiten werden nie überschrieben. Erneut auslösen: **Design → TVFH einrichten**.
5. **Einstellungen → Mitgliedsanmeldung**: Empfänger-E-Mail eintragen.
6. Empfohlen: Plugin **WP Mail SMTP** mit dem Vereins-Postfach, damit Mails zuverlässig ankommen.

## Inhalte bearbeiten (ohne Code)

- **Texte und Bilder**: Seiten → Seite öffnen. Alle Inhalte sind normale Blöcke.
- **Menü**: Design → Editor → Navigation → „Hauptmenü“.
- **Kopf- und Fußbereich**: Design → Editor → Vorlagenteile.
- **Farben und Schriften**: Design → Editor → Stile. Für dauerhafte Änderungen im Theme: `themes/tvfh-2/theme.json`.
- **Neue Abschnitte**: Im Editor auf „+“ → Vorlagen → „Starter: Abschnitte“ bzw. „Starter: Ganze Seiten“.
- **Block-Stile**: Gruppe/Spalte → Stile → „Karte“ oder „3D-Karte“; Bild → „Archivfoto“; Absatz → „Dachzeile“ / „Einleitung“.
- **3D-Turnringe**: Block „Individuelles HTML“ auf der Startseite (`data-starter-scene="rings"`).

## Designsprache (Version 0.2)

- **Farben**: Papier `#e9e2d6`, Tinte `#1b1a17`, Nudl-Rot `#c8331b`, Nacht `#13150e`, Creme `#f3e7c9`.
- **Schriften** (lokal eingebunden, OFL-lizenziert): Instrument Serif (Display), Newsreader (Text), Schibsted Grotesk (Auszeichnung), UnifrakturMaguntia (Zeitungskopf).
- **Elemente**: Datumszeile mit Haarlinien, invertierte Balken-Überschriften, Inline-Etiketten (`<mark class="tvfh-tag">`), gestrichelte Tickets, Zeitungsausschnitte, Fraktur-Zeitungskopf, Stempel, Tuschezeichnungen, Laufband, Statement-Text, der sich beim Scrollen einfärbt.
- **Scroll-Läufer**: Männchen über dem Kopfbereich, das mit dem Lesefortschritt über den Parcours läuft: Hürden, Schwingen an den Ringen, Salto vom Sprungbrett über den Kasten, Bock und Zielflagge. Läuft gedämpft hinter dem Scrollen her. Hindernisse und Positionen in `themes/tvfh-2/functions.php` (`starter-runner`).
- Inspiration: Editorial-Look moderner Portfolio- und Boutique-Websites sowie die Tradition der Höttinger Faschingszeitung (Zeitungskopf, Tuschezeichnung, Mundart-Schlagzeilen). Es werden keine fremden Logos oder Grafiken übernommen.

## Corporate Design einsetzen (wenn es fertig ist)

In `themes/tvfh-2/theme.json` die Platzhalter ersetzen:

- `settings.color.palette`: `primary` (Vereinsfarbe), `accent`, Hintergrundtöne
- `settings.typography.fontFamilies`: eigene Schriften als WOFF2 unter `themes/tvfh-2/assets/fonts/` ablegen und per `fontFace` einbinden (bleibt DSGVO-konform, weil lokal)
- Logo: Design → Editor → Kopfbereich → Website-Logo

Die 3D-Szene übernimmt die Farben automatisch aus den Tokens.

## Offene Platzhalter (TVFH)

Alle Stellen in eckigen Klammern, z. B. `[Gründungsjahr]`, `[ZVR-Zahl]`, `[Telefonnummer]`, `[Betrag]`, Trainingszeiten, Namen im Team, Social-Media-Links (aktuell nur auf die Startseiten der Netzwerke). Adresse (Schulgasse 3a) und `info@tvfh.at` bitte prüfen.

## Lokal testen

Voraussetzung: Node.js 20+. Dann `bin/dev.sh` und http://127.0.0.1:9400 öffnen (Login `admin` / `password`). Änderungen an den Dateien sind sofort sichtbar.

## Neues Projekt mit dem System

1. `themes/tvfh` kopieren und umbenennen (z. B. `themes/kunde`), in `style.css` Name und Text Domain anpassen.
2. Tokens in `theme.json` aus den Figma-Variablen übernehmen (gleiche Namen: primary, accent, ink, paper …).
3. Seitenstruktur in `inc/setup.php` (`tvfh_sitemap()`) anpassen und Patterns austauschen oder ergänzen.
4. Das Starter-Theme bleibt unverändert und bekommt Verbesserungen für alle Projekte.

## Lizenzen

Code GPL-2.0-or-later. three.js (MIT), siehe `themes/starter/assets/vendor/three/LICENSE`.
