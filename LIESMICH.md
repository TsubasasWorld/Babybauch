# Babybauch – Schwangerschaft Woche für Woche

Private Web-App (PWA) für die Schwangerschaft. Läuft im Handy-Browser, lässt sich auf den Startbildschirm legen, funktioniert offline. **Alle Daten bleiben auf dem Handy.** Kein Konto, kein Server, keine Werbung.

## Funktionen

- **Heute:** SSW (z. B. 24+3), Tage bis zum Termin, Drittel und Monat, Babygröße als Vergleich (Obst/Gemüse) mit cm und Gramm, nächste Termine und Fristen, Mutterschutz-Countdown.
- **Woche für Woche (4–42):** Baby, Mama, Tipp der Woche, eigener Teil für den Partner.
- **Termine & Fristen:** Eltern-Kind-Pass-Zeitfenster (Programm ab 1.10.2026) zum Abhaken, eigene Termine, Behördenwege Österreich (Arbeitgeber, Spitalsanmeldung, Papamonat, Wochengeld, Vaterschaft, Karenz, Kinderbetreuungsgeld).
- **Werkzeuge:** Tritte zählen, Wehen-Timer mit 5-1-1-Hinweis, Gewichtskurve mit IOM-Empfehlung, Tagebuch (Stimmung, Beschwerden), Bauchfotos, Namensliste mit Herzen für Mama und Papa, Kliniktasche, Erstausstattung, Fragen an die Ärztin.
- **Papa-Modus:** Rolle beim Einrichten oder unter Mehr. „Heute“ und „Woche“ aus Papa-Sicht, eigene Fristen (Papamonat, Familienzeitbonus, Karenz, Vaterschaft, Kinderbetreuungsgeld).
- **Abgleich ohne Server:** unter Mehr „Senden“ (Datei übers Teilen-Menü) und am anderen Handy „Laden“. Zusammengeführt wird je Angabe nach Zeitstempel (`state.zeit`, Logik in `logik.js`). Tagebuch, Gewicht, Fotos, Tritte, Wehen und PIN gehen nicht mit. Kein QR-Code: Scannen ohne fremde Bibliothek geht am iPhone nicht.
- **Kalender:** Datei (.ics) mit allen Terminen und Fristen.
- **Mehr:** Warnzeichen mit Notruf 144 und 1450, Geburt eintragen (Schutzfrist 8 bzw. 12 Wochen), PIN mit AES-256-Verschlüsselung, Backup (inkl. Fotos), alles löschen.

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
- Nummern (Kreißsaal, Hebamme, Gynäkologin, Kinderärztin) mit Anruf-Knopf; der Kreißsaal-Knopf erscheint auch im roten Notfall-Hinweis des Fragebots.
- Geburtsplan: Wünsche aus `plan.js` ankreuzen, Notizen, Ansicht zum Drucken (PDF) oder Teilen.
- Baby-Tracker: Stillen mit Timer und Seite, Fläschchen (ml), Windeln, Schlaf; nach der Geburt auf der Startseite.
- Alle drei werden beim Abgleich geteilt (Schlüssel k|, gp|, gn|, b|), der laufende Timer nicht.
