# Babybauch – Schwangerschaft Woche für Woche

Private Web-App (PWA) für die Schwangerschaft. Läuft im Handy-Browser, lässt sich auf den Startbildschirm legen, funktioniert offline. **Alle Daten bleiben auf dem Handy.** Kein Konto, keine Werbung. Ohne Server, außer ihr schaltet den verschlüsselten Live-Abgleich ein.

## Funktionen

- **Heute:** SSW (z. B. 24+3), Tage bis zum Termin, Drittel und Monat, Babygröße als Vergleich (Obst/Gemüse) mit cm und Gramm, nächste Termine und Fristen. Karte „Mutterschutz“ mit Datum und Tagen, antippen öffnet Beginn, Ende und die Fristen Arbeitgeber und Wochengeld.
- **Woche für Woche (4–42):** Baby, Mama, Tipp der Woche, eigener Teil für den Partner.
- **Termine & Fristen:** Eltern-Kind-Pass-Zeitfenster (Programm ab 1.10.2026) zum Abhaken, eigene Termine, Behördenwege Österreich (Arbeitgeber, Spitalsanmeldung, Papamonat, Wochengeld, Vaterschaft, Karenz, Kinderbetreuungsgeld).
- **Übungen:** Schwangerschaftsyoga, Hüfte, Kräftigen, Dehnen, Rückenschmerzen, Beckenboden, zu zweit und für die Geburt. Geführte Abläufe mit gezeichneter Figur, Countdown und Ton, einzelne Übungen mit Quellen, Auswahl bei Schmerzen an Schambein oder Becken, nach der Geburt nur Beckenboden. Daten und Figuren in `uebungen.js` (Recherche 26.12.2026).
- **Werkzeuge:** Tritte zählen, Wehen-Timer mit 5-1-1-Hinweis, Gewichtskurve mit IOM-Empfehlung, Tagebuch (Stimmung, Beschwerden), Bauchfotos, Namensliste mit Herzen für Mama und Papa, Kliniktasche, Erstausstattung, Arzttermin (Fragen mit Antworten, dazu Beschwerden, Gewicht und Tagebuch-Notizen seit dem letzten Termin; Antworten werden geteilt, Schlüssel qa, der Rest bleibt privat).
- **Papa-Modus:** Rolle beim Einrichten oder unter Mehr. „Heute“ und „Woche“ aus Papa-Sicht, eigene Fristen (Papamonat, Familienzeitbonus, Karenz, Vaterschaft, Kinderbetreuungsgeld).
- **Abgleich ohne Server:** unter Mehr „Senden“ (Datei übers Teilen-Menü) und am anderen Handy „Laden“. Zusammengeführt wird je Angabe nach Zeitstempel (`state.zeit`, Logik in `logik.js`). Tagebuch, Gewicht, Fotos, Tritte, Wehen und PIN gehen nicht mit. Kein QR-Code: Scannen ohne fremde Bibliothek geht am iPhone nicht.
- **Kalender:** Datei (.ics) mit allen Terminen und Fristen.
- **Warnzeichen:** eigene Seite mit Notruf 144, 1450 und Kreißsaal.
- **Mehr:** Geburt eintragen (Schutzfrist 8 bzw. 12 Wochen), PIN mit AES-256-Verschlüsselung, Backup (inkl. Fotos), alles löschen.

Marktvergleich: `MARKTANALYSE.md`.

## Testen

```
npx --yes http-server@14.1.1 apps/babybauch -p 5182 -c-
node apps/babybauch/test/logik.test.js
```

Updates: bei Dateiänderungen `CACHE` in `sw.js` hochzählen.

## Grenzen

Kein Medizinprodukt. Größen sind Durchschnittswerte. Eltern-Kind-Pass-Fenster nach dem Programm ab 1.10.2026 (oesterreich.gv.at, gesundheit.gv.at); die genauen Termine legt die Ärztin fest. Fotos werden nicht mit der PIN verschlüsselt.

## Fragebot „Frag nach“
- Offline, ohne Server: `bot.js` durchsucht `wissen.js` (160 geprüfte Antworten mit Quellen, Stand Dezember 2026).
- Wissen ändern: `wissen/medizin.json` oder `wissen/oesterreich.json` bearbeiten, dann `node wissen/bauen.js` (prüft Quellen, Kategorien, Dubletten) und `node test/bot.test.js`.
- Bei Notfall-Wörtern (Blutung, Fruchtwasser, weniger Bewegungen …) zeigt der Bot immer zuerst den Hinweis Kreißsaal/144.
- Beträge und Fristen jährlich prüfen (KBG, Familienbeihilfe, Familienzeitbonus), Quelle oesterreich.gv.at.

## Wichtige Nummern, Geburtsplan, Baby-Tracker (12.12.2026)
- Nummern (Kreißsaal, Hebamme, Gynäkologin, Kinderärztin) mit Anruf-Knopf, optional Adresse (Route) und Öffnungszeiten; die Gynäkologin steht auch auf der Seite „Arzttermin“; der Kreißsaal-Knopf erscheint auch im roten Notfall-Hinweis des Fragebots.
- Geburtsplan: Wünsche aus `plan.js` ankreuzen, Notizen, Ansicht zum Drucken (PDF) oder Teilen.
- Baby-Tracker: Stillen mit Timer und Seite, Fläschchen (ml), Windeln, Schlaf; nach der Geburt auf der Startseite.
- Alle drei werden beim Abgleich geteilt (Schlüssel k|, gp|, gn|, b|), der laufende Timer nicht.

## Live-Abgleich übers Internet (14.12.2026, optional)
- `sync.js`: gleicht die gemeinsamen Daten automatisch über Firebase ab (gratis Spark-Tarif, Firestore REST + anonyme Anmeldung, kein SDK). Alle 10 s und nach jeder Änderung, solange die App offen ist.
- **Ende-zu-Ende verschlüsselt:** Aus dem 16-stelligen Familien-Code entstehen Dokument-ID (SHA-256) und AES-256-Schlüssel (PBKDF2). Firebase sieht nur Zeichensalat. Geteilt wird dasselbe Paket wie beim Datei-Abgleich (`L.paket`), zusammengeführt mit `L.abgleichen`; gleichzeitiges Schreiben über `updateTime`-Vorbedingung.
- Bedienung: Mehr → Live-Abgleich → auf einem Handy „Code erstellen“, am anderen „Code eingeben“ (auch schon bei der Einrichtung).
- Einrichtung: Firebase-Projekt, Authentication → Anonym aktivieren, Firestore anlegen, Regeln aus `firestore.rules`, dann `apiKey` und `projectId` in `sync.js` (CONFIG) eintragen. Ohne Eintrag ist die Funktion unsichtbar. Empfohlen: in der Google Cloud Console den API-Key per HTTP-Referrer auf `tsubasasworld.github.io/*` beschränken.
- Wenn die Daten am Server nicht zum Code passen (beschädigt/überschrieben), bietet Mehr → Live-Abgleich „Server-Stand durch meinen ersetzen“ an.
- Test: `node test/sync.test.js` (zwei Handys gegen nachgebautes Firebase).

## Aufbau und Design (26.12.2026)

**Aufbau**
- Heute: Zeichnung der Woche, „SSW 24+0“, Resttage, Linie mit drei Dritteln, nächster Termin, eine Sache für heute (überfällige Aufgabe, dann Nährstoffe, dann nächste Aufgabe), zwei Knöpfe. Papa sieht statt „eine Sache“ die Karte „Heute für sie“ und was sie unter „Was dir gerade hilft“ geschrieben hat.
- „Ich brauch was“ (`wunschKarte`): Sie schickt einen Wunsch, beim Papa steht er ganz oben mit „Mach ich“, das sieht sie. Liegt in `planNotiz` (gn|wunsch, gn|wunschok), geht also über den normalen Abgleich. Benachrichtigung siehe unten.
- Benachrichtigung aufs Papa-Handy (`push.js`, `sw.js`, `bote/worker.js`): Papa schaltet sie unter Mehr → Abgleich ein. Die Anmeldung seines Handys (gn|push) geht über den verschlüsselten Live-Abgleich zu ihr, nie in die Abgleich-Datei. Ihr Handy verschlüsselt den Wunsch und schickt ihn über den Boten (Cloudflare Worker, gratis, speichert nichts) an Apple/Google. Adresse des Boten steht in `BOTE` in `push.js`; leer = Funktion unsichtbar. Der Bote läuft bei Cloudflare zweimal mit demselben Code: Pages-Projekt `kleiner-bote` (öffentliche Adresse, `_worker.js`) und Worker `app-bote` (nur Minutentakt), beide mit der D1-Datenbank `app-bote` als `DB`. Bei Änderungen an `bote/worker.js` beide neu veröffentlichen. Ideal und Arbeitszeit nutzen ihn über `/plan` mit. Tests: `node test/push.test.js`, `node test/bote.test.js`.
- „Wann soll ich anrufen?“ (Warnzeichen): eigene Seite (`vWarn`) mit Anrufknöpfen oben. Bewusst nicht auf „Heute“ und ohne Rot im Link, weil ein dauernder Hinweis beunruhigt. Erreichbar von Mehr, Tritte, Wehen-Timer und Arzttermin. Nach der Geburt zeigt sie die Wochenbett-Warnzeichen.
- Termine: „Jetzt dran“ zuerst, dann Kommendes, Früheres eingeklappt mit „Alle abhaken“ (fragt nach), Erledigtes ganz unten.
- Wir: gemeinsame Aufgaben (wer, bis wann), „Vor dem Baby noch gemeinsam“, Momente. Läuft über den Abgleich (Schlüssel a, ad, mo, Liste zweisam).
- Werkzeuge: Liste mit Stand. Oben die drei, die in dieser Phase zählen (`wichtig()`), jedes Werkzeug nur einmal. Neues Werkzeug in `TOOLS` und `GRUPPEN` eintragen.
- Mehr: Unterseiten Abgleich, Schwangerschaft und Geburt, Daten und Kalender (`m-…`).
- Updates: `sw.js` fragt immer beim Server nach, die App lädt sich bei neuer Fassung selbst neu (nicht beim Tippen, nicht in einem Werkzeug). Dafür bei jeder Änderung `CACHE` erhöhen.
- Zählweise überall „SSW 24+0“.

**Aussehen: Mama und Papa**
- Zwei Farbsätze als Variablen oben in `style.css`: Mama Rosé und Beere, Papa Salbei und Petrol. `farben()` setzt `html[data-rolle]` und die Statusleiste, vor der Rollenwahl gilt Mama. Koralle (`--mar`) im Hellen nur als Fläche, Schrift darauf immer `--auf-mar`. Rot (`--period`) nur für Warnzeichen und Notruf. Schrift mindestens 4,5:1.
- Papa hat auf „Heute“ einen kompakten Kopf und eine eigene Reihenfolge: Wunsch, Woche, (ab SSW 36 „Es geht los“), Heute für sie, Was ihr hilft, Aufgaben, Termin. Bei den Werkzeugen steht „Vorbereiten und Geburt“ vor „Alltag“.
- Seite „Woche“ in Karten (Klasse `.woche`), der Tipp farbig unterlegt, Wochen als Raster zu sechst. Sonst kaum Karten: Text direkt auf dem Hintergrund, Trennung durch Abstand und Linien. Knöpfe rund, Zeichnung auf weicher Fläche.
- Schriften lokal in `schrift/` (SIL OFL 1.1): Gabriela für Überschriften, nur Stärke 400, kein künstliches Fett (`OFL-Gabriela.txt`), Figtree für alles andere (`OFL.txt`).
- `bilder.js`: eigene Zeichnungen (SVG) zum Größenvergleich, eine je `vgl` in `daten.js`; `test/bilder.test.js` prüft das. Weich und rund, keine Gitterlinien, erkennbar auf allen vier Hintergründen.
- App-Symbol: Vorlage `icon.svg` (Mama mit Bauch und Herz, eines für beide), daraus `icon-512.png`, `icon-192.png`, `icon-180.png`. Motiv im inneren Kreis lassen, Android schneidet rund zu.
