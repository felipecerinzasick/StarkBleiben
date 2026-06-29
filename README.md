# StarkBleiben Übersicht

Statische erste Version für eine deutsche Präventionsplattform für Menschen ab 60. Enthalten sind:

- Gesundheitspfad mit kurzer Einstufung
- Fortschritt für zertifizierbare Präventionskurse
- Wochenplan mit kleinen Aktionen
- Nachrichtenfunktion „Jan fragen“
- Bescheinigungsbereich mit Beispieldokumenten
- Fortschrittswerte für Sicherheit und Selbstständigkeit
- Videobibliothek
- Kleiner Node.js-Webservice für Demo-Daten, Nachrichten, Fortschritt und Downloads

## Bildwelt

Die Startansicht nutzt eine eigene SVG-Illustration im Repository (`assets/movement-path.svg`).
Damit bleibt die erste Version unabhängig von externen Bildlizenzen und Fotoassets.

## Lokale Vorschau

Den Webservice lokal starten:

```sh
npm start
```

Danach `http://localhost:3000` öffnen.

## Bereitstellung auf Render

Dieses Repository ist für Render als Node.js-Webservice vorbereitet.

1. Diesen Ordner in ein GitHub- oder GitLab-Repository pushen.
2. In Render einen neuen Web Service aus diesem Repository erstellen.
3. `Node` als Sprache verwenden.
4. `npm install` als Build-Befehl verwenden.
5. `npm start` als Start-Befehl verwenden.

Die enthaltene `render.yaml` kann auch als Vorlage genutzt werden.
