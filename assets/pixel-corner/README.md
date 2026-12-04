# Unfancy: Pixel-Ecke

Die Szene ist ein Easter Egg auf Home. Klick, Tap, Enter und Leertaste öffnen und
schließen den Knick; bei Fokus auf dem Knick schließt auch Escape. Es gibt keine
zusätzlichen Requests an Steam oder Spotify und keine neue Speicherung.

- In `scenes.mjs` sind vier neutrale Demo-Szenen mit fünf Farbplätzen (0–4).
  Eine Szene besteht aus Rechtecken auf einem 32×32-Raster. Spätere Rechtecke
  übermalen frühere. Neue Szenen können einfach ergänzt werden.
- `steamScenes` ist absichtlich leer. Für ein bestimmtes Spiel Steam-App-ID
  und Szenenname eintragen. Ohne Zuordnung gilt das Tagesmotiv.
- Der aktuell laufende Spotify-Track bestimmt die Farbpalette (ID, alternativ
  Interpret und Titel). Ansonsten wählt das Datum in Europe/Berlin die Palette.
  Motiv und Palette haben getrennte Seeds. API-Fehler und als veraltet markierte
  Antworten gelten nicht als Live-Daten.
- Nach dem Hinzufügen weiterer statischer Moduldateien auch die Assetliste und
  Cache-Version in `sw.js` aktualisieren.

Tests: `node --test tests/pixel-corner.test.mjs`.
