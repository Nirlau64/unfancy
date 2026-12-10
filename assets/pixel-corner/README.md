# Unfancy Pixel-Ecke

Auf der Startseite lässt sich die untere rechte Papierecke per Klick, Ziehen
oder Tastatur aufziehen. Escape oder das Schließen-Symbol klappt sie zurück.

- Steam-App-ID `594650` aktiviert Hunt; `230410` aktiviert Warframe.
  Ohne bekanntes aktives Steam-Spiel rotiert die Seite täglich (Europe/Berlin)
  zwischen League of Legends (Sona, Xerath, Leona und Heulende Schlucht),
  Hunt und Warframe. Die LoL-Fanart verwendet keinen zusätzlichen API-Aufruf
  und keine Steam-App-ID. Die Demo-Kühe gehören nicht zur Live-Auswahl.
- Der aktive Spotify-Titel bestimmt die Farbpalette; ohne Titel bleibt die
  Palette für den Tag stabil. Es werden nur die vorhandenen Home-Antworten
  genutzt. Offline funktioniert die tägliche Kombination ebenso.
- Die Sprites und App-Zuordnungen stehen in `scenes.mjs`. Ein Rechteck ist
  `[x,y,Breite,Höhe,Farbindex]`. Die Vetterli nutzt eine 32er-Grundform
  plus eine lokale Detail-Ebene auf dem doppelten Raster.
