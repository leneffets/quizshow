# Spezifikation: Quiz Show

## Ziel

Statische Web-App zum Laden, Spielen, Bearbeiten, Speichern und Exportieren von Quizfragen über Base64-kodiertes JSON in einem URL-Parameter.

## Technische Grenzen

- Nur HTML, CSS und modernes JavaScript mit ES Modules
- Keine Frameworks
- Keine externen Libraries
- Keine Build-Tools
- Kein Backend
- Direkt statisch hostbar

## Datenformat

```json
{
  "title": "Mathe Quiz Klasse 5",
  "description": "Brueche und Verhaeltnisse",
  "settings": {
    "shuffleAnswers": true,
    "shuffleQuestions": false,
    "theme": "system"
  },
  "questions": [
    {
      "id": "q1",
      "type": "single-choice",
      "question": "Was ist 1/2 + 1/4?",
      "answers": [
        { "id": "a", "text": "2/6" },
        { "id": "b", "text": "3/4" },
        { "id": "c", "text": "1/8" }
      ],
      "correctAnswerIds": ["b"],
      "explanation": "1/2 sind 2/4. 2/4 + 1/4 = 3/4.",
      "userAnswerIds": []
    }
  ],
  "result": {
    "answered": 0,
    "correct": 0,
    "completed": false,
    "completedAt": null
  }
}
```

## Ladeverhalten

1. `data` aus der URL lesen.
2. Base64 URL-safe dekodieren.
3. JSON parsen.
4. Struktur plausibilisieren und normalisieren.
5. Bei Fehlern Beispielquiz laden und Meldung anzeigen.

## Quizlogik

- Unterstützt aktuell `single-choice`.
- Benutzerantworten werden in `question.userAnswerIds` gespeichert.
- Korrektur erfolgt nur über `answer.id`, nie über Antwortposition.
- Ergebnis wird aus allen Fragen berechnet und in `result` gespeichert.
- Abschluss setzt `result.completed = true` und `result.completedAt` als ISO-Zeitpunkt.

## Mischlogik

- `settings.shuffleAnswers`: Antwort-IDs pro Frage werden beim Durchlauf gemischt.
- `settings.shuffleQuestions`: Frage-IDs werden beim Durchlauf gemischt.
- Reihenfolgen bleiben während eines Durchlaufs stabil.
- Beim Zurücksetzen oder erneuten Spielen werden Reihenfolgen neu erzeugt.

## Editor und Export

- Der Verwaltungsbereich ist standardmäßig verborgen und steht immer unter dem Quiz.
- Das Textfeld zeigt nach dem Aufklappen das komplette aktuelle JSON formatiert.
- `JSON kopieren`: kopiert formatiertes JSON.
- `JSON aus Feld laden`: parst, validiert und normalisiert den Textfeldinhalt.
- `Base64 kopieren`: kopiert URL-safe Base64 des aktuellen JSON.
- `Share-URL kopieren`: kopiert die aktuelle URL mit gesetztem `data` Parameter.
- `Zurücksetzen`: leert Antworten, Ergebnis und Durchlauf-Reihenfolgen.

## KI-Generierung

- Im Verwaltungsbereich gibt es Felder für OpenRouter API-Key, Modell, Anzahl von 1 bis 30 und Aktion.
- Die Standardaktion ist Anhängen; optional kann Überschreiben gewählt werden.
- Der API-Key wird lokal in `LocalStorage` gespeichert und ist nur für persönliche Nutzer-Keys gedacht.
- Neue Fragen werden per OpenRouter erzeugt, validiert und je nach Aktion an `questions` angehängt oder ersetzen die bestehende Fragenliste.
- Bei API-, Netzwerk-, JSON- oder Validierungsfehlern bleibt das bestehende Quiz unverändert.

## Persistenz

- Aktueller Quizstand wird in `LocalStorage` unter `quizshow:quiz` gespeichert.
- Theme wird separat unter `quizshow:theme` gespeichert.
- OpenRouter-Konfiguration wird unter `quizshow:openrouter:key`, `quizshow:openrouter:model`, `quizshow:openrouter:count` und `quizshow:openrouter:mode` gespeichert.
- Fehler durch blockiertes `LocalStorage` werden abgefangen.

## Progressive Web App

- `manifest.webmanifest` definiert Name, Start-URL, Standalone-Display, Theme-Farbe und Icons.
- `service-worker.js` cached die statischen Kerndateien für Offline-Start.
- PNG-Icons liegen in 180, 192 und 512 Pixeln vor; maskable Icons sind für Android-Launcher enthalten.
- `index.html` bindet Manifest, Apple Touch Icon und Theme-Metadaten ein.

## Robustheit

- Ungültiges Base64 und ungültiges JSON werden abgefangen.
- Fehlende Felder erhalten Defaults.
- Doppelte IDs werden normalisiert.
- Leere Quizze werden ohne Absturz angezeigt.
- Kopieren nutzt Clipboard API mit Fallback.
- PWA-Funktion ist optional; wenn Service-Worker-Registrierung fehlschlägt, bleibt das Quiz nutzbar.

## Erweiterungspunkt

`app.js` enthält `openRouterIntegration` als zentrale Stelle für die OpenRouter.ai-Anbindung.
