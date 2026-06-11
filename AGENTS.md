# AGENTS.md

## Projekt

Quiz Show ist eine rein statische Web-App. Sie muss ohne Build-Schritt, Backend, Frameworks oder externe Libraries funktionieren.

## Wichtige Regeln

- Keine Dependencies hinzufügen.
- Kein bundling voraussetzen.
- App muss direkt über `index.html` und einen statischen Server laufen.
- Antwortkorrektur immer über stabile IDs aus `answers[].id`, niemals über Array-Positionen.
- Base64-Export bleibt URL-safe.
- Fehlerhafte Nutzerdaten müssen abgefangen und verständlich angezeigt werden.
- Leere oder teilweise kaputte Quizdaten dürfen keine JavaScript-Fehler auslösen.

## Dateien

- `index.html`: DOM-Struktur und Script-Einstieg.
- `styles.css`: Design, Themes, responsive Layouts und Zustände.
- `app.js`: gesamte Anwendungslogik.
- `manifest.webmanifest`: PWA-Manifest.
- `service-worker.js`: statischer Offline-Cache.
- `icons/`: PWA- und Touch-Icons.
- `SPEC.md`: fachliche und technische Anforderungen.
- `README.md`: Nutzung und Projektüberblick.

## Entwicklungsnotizen

- CSS nutzt Custom Properties für Themes.
- `settings.theme` und `LocalStorage` halten die Theme-Auswahl.
- `state.questionOrder` und `state.answerOrders` speichern stabile Durchlauf-Reihenfolgen.
- `normalizeQuiz` ist die zentrale Plausibilisierung für URL-Import und Editor-Import.
- `openRouterIntegration` in `app.js` ist die zentrale Stelle für OpenRouter.ai-Funktionen.
- Die Quizverwaltung muss auf allen Bildschirmbreiten unter dem Quiz bleiben.
- OpenRouter-Keys werden lokal im Browser gespeichert; kein Betreiber-Key in den Code schreiben.
- OpenRouter-Generierung hängt standardmäßig an; Überschreiben ersetzt nur die Fragenliste, nicht Titel, Beschreibung oder Einstellungen.
- PWA-Assets müssen statisch bleiben und ohne Build-Schritt funktionieren.

## Manuelle Prüfung

Vor Abgabe mindestens prüfen:

1. Seite lädt ohne `data` Parameter.
2. Ungültiger `data` Parameter zeigt Meldung und lädt Beispielquiz.
3. Antwortauswahl speichert `userAnswerIds`.
4. Richtig/falsch Feedback nutzt IDs korrekt trotz Antwortmischung.
5. Ergebnis aktualisiert `result`.
6. JSON aus dem Verwaltungsbereich kann geladen werden.
7. Base64 und Share-URL lassen sich kopieren.
8. Light, Dark und System Theme funktionieren.
9. OpenRouter-Generierung zeigt ohne Key eine Fehlermeldung und verändert das Quiz nicht.
10. Manifest und Service Worker werden über einen statischen Server ausgeliefert.
