# StarkBleiben Übersicht

Statische erste Version für eine deutsche Präventionsplattform für Menschen ab 60. Enthalten sind:

- Gesundheitspfad mit kurzer Einstufung
- Fortschritt für zertifizierbare Präventionskurse
- Wochenplan mit kleinen Aktionen
- Nachrichtenfunktion „Jan fragen“
- Bescheinigungsbereich mit Beispieldokumenten
- Fortschrittswerte für Sicherheit und Selbstständigkeit
- Videobibliothek

## Bildwelt

Die Startansicht nutzt eine eigene SVG-Illustration im Repository (`assets/movement-path.svg`).
Damit bleibt die erste Version unabhängig von externen Bildlizenzen. Das Foto von Jan bleibt nur
klein im Bereich „Jan fragen“ sichtbar.

## Lokale Vorschau

`index.html` direkt im Browser öffnen oder den Ordner lokal bereitstellen:

```sh
python3 -m http.server 4173
```

Danach `http://localhost:4173` öffnen.

## Bereitstellung auf Render

Dieses Repository ist für Render als statische Webseite vorbereitet.

1. Diesen Ordner in ein GitHub- oder GitLab-Repository pushen.
2. In Render eine neue statische Webseite aus diesem Repository erstellen.
3. `./` als Veröffentlichungsordner verwenden.
4. `true` als Build-Befehl verwenden oder das Feld in Render leer lassen.

Die enthaltene `render.yaml` kann auch als Vorlage genutzt werden.
