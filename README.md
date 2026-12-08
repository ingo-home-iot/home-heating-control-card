# Home Heating Control Card

Dashboard-Karte pro Zone für die Integration [Home Heating Control](https://github.com/ingo-home-iot/home-heating-control). Benötigt Integration **ab Version 0.7.0** (Attribut `thermostats` am Entscheidungssensor).

![Vorschau der Zonenkarte](docs/preview.svg)

## Was die Karte zeigt

- Ring-Regler für die Solltemperatur der Zone, Farbe nach Zustand (orange = Komfort/heizt, blau = ECO, rot = Fenster offen), Punkt für die Raumtemperatur
- Status in Klartext (Entscheidung der Zone), Handverstellung, Heizzeit heute, Fenster
- Schalter **Zone an** und **ECO nur hier**, Stepper für die **ECO-Absenkung**
- Alle Thermostate der Zone mit Ist- und Soll-Temperatur (Tipp öffnet das Thermostat)
- **Langer Druck auf den Titel** (oder Tipp auf das Regler-Symbol) öffnet ein Popup mit den globalen Modi: Heizung aktiv, Komfort, ECO, Party (Dauer, Temperatur), Urlaub (Rückkehr), Home Office (bis, von und bis Uhrzeit)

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
