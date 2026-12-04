# Unfancy Pixel-Ecke

Auf der Startseite lässt sich die untere rechte Papierecke per Klick, Ziehen
oder Tastatur aufziehen. Escape oder das Schließen-Symbol klappt sie zurück.

- Steam-App-ID `594650` aktiviert Hunt mit Darrow Livestock, Redneck’s Daughter
  und der Vetterli 71 Silencer. Ohne bekanntes aktives Spiel wählt die Seite
  pro Tag (Europe/Berlin) aus den fertigen Spielmotiven, aktuell nur Hunt.
  Die Demo-Kühe gehören nicht zur Live-Auswahl.
- Der aktive Spotify-Titel bestimmt die Farbpalette; ohne Titel bleibt die
  Palette für den Tag stabil. Es werden nur die vorhandenen Home-Antworten
  genutzt. Offline funktioniert die tägliche Kombination ebenso.
- Die Sprites und App-Zuordnungen stehen in `scenes.mjs`. Ein Rechteck ist
  `[x,y,Breite,Höhe,Farbindex]`. Die Vetterli nutzt eine 32er-Grundform
  plus eine lokale Detail-Ebene auf dem doppelten Raster.
