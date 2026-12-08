# Home Heating Control Card

Dashboard-Karte pro Zone für die Integration [Home Heating Control](https://github.com/ingo-home-iot/home-heating-control). Benötigt Integration **ab Version 0.7.0** (Attribut `thermostats` am Entscheidungssensor).

![Zonenkarte im Dial-Stil (links, zwei Varianten) und klassisch (rechts)](docs/screenshot-cards.png)

## Was die Karte zeigt

- Ring-Regler für die Solltemperatur der Zone, Farbe nach Zustand (orange = Komfort/heizt, blau = ECO, rot = Fenster offen), Punkt für die Raumtemperatur
- Status in Klartext (Entscheidung der Zone), Handverstellung, Heizzeit heute, Fenster
- Schalter **Zone an** und **ECO nur hier**, Stepper für die **ECO-Absenkung**
- Alle Thermostate der Zone mit Ist- und Soll-Temperatur (Tipp öffnet das Thermostat)
- **Langer Druck auf den Titel** (oder Tipp auf das Regler-Symbol) öffnet ein Popup mit den globalen Modi: Heizung aktiv, Komfort, ECO, Party (Dauer, Temperatur), Urlaub (Rückkehr), Home Office (bis, von und bis Uhrzeit)

## Darstellung „Dial" (ab 0.3.0)

Neben der klassischen Ringanzeige gibt es einen Drehknopf mit Rändelring. Der Ring leuchtet je nach Zustand orange (heizt), blau (ECO) oder rot (Fenster offen). Kleine Symbole im Zifferblatt zeigen Heizen, ECO, Handverstellung, Sonne, Vorheizen, Home Office, Bett und Problem. Der Sollwert wird am Ring gezogen und erst nach „Übernehmen" gesendet.

```yaml
type: custom:home-heating-control-card
entity: sensor.heizung_arbeitszimmer_entscheidung
style: dial   # classic (Standard) oder dial
```

Im visuellen Editor findest du die Auswahl unter „Darstellung". Ohne `style` bleibt alles wie bisher.

Im Dial stehen unten im Zifferblatt Statussymbole mit Farbe: Heizkörper (orange = Zone an, grau = Zone aus), Flamme (heizt gerade), Blatt (ECO, blau) sowie Fenster, Handverstellung, Sonne, Vorheizen, Home Office, Bett und Problem. Die +/−-Tasten entfallen, der Sollwert wird am Ring gezogen. Das Fenster-Symbol ist immer da (grau = zu, rot = offen), bei Handverstellung steht die Uhrzeit daneben, und unter den Symbolen steht die Heizzeit von heute.

Anzeige-Optionen (alle im Editor schaltbar, ab 0.5.0):

| Option | Bedeutung | Standard klassisch | Standard Dial |
|---|---|---|---|
| `show_name` | Überschrift (Zonenname, optional mit `name:`) | an | an |
| `show_subtitle` | Untertitel unter dem Namen | an | an |
| `show_badge` | Betriebsanzeige oben rechts (heizt / ECO / ruht) | an | an |
| `show_thermostats` | Liste der Thermostate mit Ist/Soll | an | aus |
| `show_footer` | Fußzeile (Heizzeit, Handverstellung, Fenster), die Felder öffnen den Detaildialog | an | aus |

Die Chips „Zone an" und „ECO nur hier" stehen im Dial zentriert.

## Popup „Heizung, alle Zonen"

Langer Druck auf den Titel oder Tipp auf das Regler-Symbol öffnet die globalen Modi:

![Popup mit den globalen Modi](docs/screenshot-modes-popup.png)


## Bedienung der Solltemperatur

Ring ziehen oder +/− tippen. Gesendet wird **erst nach „Übernehmen“**. Ohne Bestätigung springt die Anzeige nach 15 Sekunden zurück. So gibt es keine versehentliche Handverstellung. Beim Übernehmen wird die Temperatur an alle Thermostate der Zone gesendet; die Integration zeigt dann „Handverstellung bis …“.

## Installation

1. HACS, Dashboard, Menü, **Benutzerdefinierte Repositories**: `https://github.com/ingo-home-iot/home-heating-control-card`, Typ **Dashboard**
2. Karte installieren, Browser neu laden (Strg+F5)
3. Im Dashboard „Karte hinzufügen“, **Home Heating Control Zone**, Entscheidungssensor der Zone wählen

YAML:

```yaml
type: custom:home-heating-control-card
entity: sensor.wohnzimmer_entscheidung
name: Wohnzimmer   # optional
```

Die übrigen Entitäten der Zone findet die Karte selbst (gleiches Gerät). Eine Karte pro Zone.

## Entwicklung

Eine einzelne Datei ohne Abhängigkeiten und ohne Build-Schritt: `home-heating-control-card.js`. Ideen und Fehler gern als Issue.
