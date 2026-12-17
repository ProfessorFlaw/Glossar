# Glossar

Fachbegriffe einfach erklärt. Die Website liest alle Einträge aus der Datei
[`begriffe.yaml`](begriffe.yaml) und wird über GitHub Pages veröffentlicht.

## Einen Begriff hinzufügen

1. Öffne `begriffe.yaml` auf GitHub und klicke auf das Stift-Symbol (Bearbeiten).
2. Füge am Ende einen neuen Eintrag hinzu, zum Beispiel:

   ```yaml
   - begriff: Inflation
     erklaerung: >
       Anhaltender Anstieg des allgemeinen Preisniveaus.
   ```

3. Unten auf **Commit changes** klicken. Nach ein bis zwei Minuten ist der Begriff online.

Die Reihenfolge in der Datei ist egal, die Website sortiert alphabetisch.

## Felder

| Feld            | Pflicht | Bedeutung |
|-----------------|---------|-----------|
| `begriff`       | ja      | Name des Begriffs |
| `erklaerung`    | ja      | Erklärungstext. Eine Leerzeile erzeugt einen neuen Absatz. |
| `unterbegriffe` | nein    | Liste von Unterbegriffen, jeweils mit `begriff` und `erklaerung`. Sie erscheinen in der Reihenfolge aus der Datei. |
| `siehe_auch`    | nein    | Liste anderer Hauptbegriffe, die verlinkt werden. Der Name muss genau wie dort geschrieben sein. |

Beispiel mit allen Feldern:

```yaml
- begriff: Konjunktur
  erklaerung: >
    Schwankungen der gesamtwirtschaftlichen Aktivität.
  siehe_auch:
    - Rezession
  unterbegriffe:
    - begriff: Aufschwung
      erklaerung: >
        Phase, in der Produktion und Beschäftigung steigen.
```

## Tipps zur Schreibweise

- Einrückung mit **Leerzeichen**, nicht mit Tabs. Jede Ebene zwei Leerzeichen.
- Nach `erklaerung: >` den Text in den folgenden Zeilen eingerückt schreiben.
  So machen Doppelpunkte oder Anführungszeichen im Text keine Probleme.
- Wenn die Seite nach einer Änderung „konnten nicht geladen werden“ zeigt,
  stimmt meist eine Einrückung nicht. Ein Prüf-Tool wie
  [yamllint.com](https://www.yamllint.com/) zeigt die Stelle an.

## Lokal ansehen

Die Seite muss über einen kleinen Webserver geöffnet werden (nicht per Doppelklick):

```sh
python3 -m http.server
```

Dann im Browser `http://localhost:8000` öffnen.

## Lizenzen

Enthält [js-yaml](https://github.com/nodeca/js-yaml) (MIT-Lizenz, siehe `assets/js-yaml.LICENSE`).
