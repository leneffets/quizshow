# Quiz Show

Eine statische Quiz-Show-Web-App ohne Framework, Build-Tool, Backend oder externe Libraries.

## Starten

Die App kann direkt als statische Seite gehostet werden, zum Beispiel mit GitHub Pages oder Cloudflare Pages.

Lokal reicht ein einfacher statischer Server:

```bash
python3 -m http.server 8080
```

Danach `http://localhost:8080` im Browser öffnen.

## Daten laden

Beim Start liest die App den URL-Parameter `data`. Darin liegt Base64-kodiertes JSON im Quizformat.

Beispiel:

```text
https://example.com/?data=BASE64_JSON
```

Wenn `data` fehlt, kaputt ist oder keine plausible Quizstruktur enthält, lädt die App ein Beispielquiz und zeigt eine verständliche Meldung an.

## Funktionen

- Quiz starten, Fragen beantworten und direkt Feedback sehen
- Antworten und Fragen optional mischen
- Antwortprüfung ausschließlich über stabile `answer.id`
- Fortschrittsbalken, Score-Badge und Ergebnis-Screen
- Ergebnis wird im JSON gespeichert
- Aktueller Stand wird automatisch in `LocalStorage` gespeichert
- Verborgener Verwaltungsbereich mit editierbarem JSON
- Buttons für JSON, Base64, Share-URL, Laden aus dem Verwaltungsbereich und Zurücksetzen
- Neue Fragen direkt per persönlichem OpenRouter API-Key erzeugen
- Light Mode, Dark Mode und System Mode über CSS Custom Properties
- Progressive Web App mit Manifest, Service Worker und installierbaren Icons
- Kleine Konfetti-Animation nach guten Ergebnissen

## JSON bearbeiten

Der Verwaltungsbereich zeigt nach dem Aufklappen das vollständige aktuelle Quiz als formatiertes JSON. Es ist bewusst einfach gehalten, damit es per Copy & Paste an ChatGPT, Codex oder andere Tools gegeben werden kann.

Nach manuellen Änderungen im Verwaltungsbereich auf `JSON aus Feld laden` klicken. Die App validiert und normalisiert die Struktur defensiv.

## Fragen mit OpenRouter erzeugen

Im Verwaltungsbereich kann ein persönlicher OpenRouter API-Key hinterlegt werden. Die App sendet das aktuelle Quiz als Kontext an OpenRouter. Standardmäßig werden neue Fragen direkt an das aktive Quiz angehängt; alternativ kann die bestehende Fragenliste überschrieben werden.

Der Key wird lokal in diesem Browser gespeichert. Da die App rein statisch ist, darf hier kein gemeinsamer Betreiber-Key verwendet werden.

## Dateien

- `index.html`: Markup und UI-Struktur
- `styles.css`: responsive Quiz-Show-Optik, Themes und Zustände
- `app.js`: Quizlogik, Validierung, Base64, LocalStorage und Export
- `manifest.webmanifest`: PWA-Metadaten für Installation
- `service-worker.js`: Offline-Cache für die statischen App-Dateien
- `icons/`: App-Icons für Browser, Android und iOS
- `SPEC.md`: komprimierte technische Spezifikation
- `AGENTS.md`: Hinweise für spätere Coding-Agenten

## Spätere KI-Anbindung

In `app.js` liegt die OpenRouter-Anbindung in `openRouterIntegration` und den zugehörigen Generatorfunktionen.
