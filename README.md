# AIOStreams for Home Assistant OS

Zwei HAOS-Add-ons auf Basis von [benkelly/ha-addons](https://github.com/benkelly/ha-addons/tree/main/aiostreams) und dem offiziellen [AIOStreams-Image](https://github.com/Viren070/AIOStreams).

| Add-on | Kanal | Standardport am Host |
| --- | --- | --- |
| AIOStreams | Stable | 3000 |
| AIOStreams Nightly | Vorabversion | 3001 |

Die Stable-Dateien stammen aus dem verlinkten Vorbild. Nightly verwendet dieselben Startdateien mit einem eigenen Slug und einem fest gepinnten Nightly-Image. Es gibt keinen Docker-Image-Wechsel innerhalb eines laufenden Add-ons. Der optionale Dashboard-Schalter in `examples/channel-switch.yaml` startet den gewählten Kanal und stoppt den anderen.

## Installation

1. Den Inhalt dieses Ordners als eigenes GitHub-Repository veröffentlichen. `repository.yaml` muss im Stammverzeichnis liegen. Den Repository-Link in dieser Datei und die `url`-Felder der Add-ons bei Bedarf auf das eigene Repository ändern.
2. In Home Assistant unter Einstellungen → Add-ons → Add-on-Store → Repositories die URL des eigenen Repositorys hinzufügen.
3. Beide gewünschten Add-ons installieren. Für einen reinen Stable-Betrieb genügt das Stable-Add-on.
4. `BASE_URL` für jedes installierte Add-on auf die tatsächlich erreichbare Adresse setzen, beispielsweise `http://homeassistant.local:3000` bzw. `http://homeassistant.local:3001`.
5. Add-on starten und die Weboberfläche öffnen.

## Kanal wechseln

Manuell das bisherige Add-on stoppen und das andere starten. Für einen Schalter in der Home-Assistant-Oberfläche die Datei `examples/channel-switch.yaml` als Home-Assistant-Paket einbinden oder den Helfer und die Automation daraus übernehmen. In der Automation die beiden Platzhalter durch die tatsächlichen Add-on-Slugs aus den jeweiligen Add-on-Seiten ersetzen. Bei beiden Add-ons „Start beim Booten“ deaktivieren, damit die Automation den Start übernimmt. Watchdog bei beiden deaktivieren, falls er gestoppte Instanzen wieder startet. Den Helfer „AIOStreams Nightly“ einschalten für Nightly und ausschalten für Stable. Die Automation synchronisiert den gewählten Kanal auch beim Start von Home Assistant.

**Daten bleiben getrennt.** Jedes Add-on hat ein eigenes `/data`, eine eigene Datenbank und einen eigenen generierten Schlüssel. Der Schalter migriert keine Konfigurationen. Vor einem Wechsel ein Home-Assistant-Backup erstellen. Bei einer manuellen Migration müssen Datenbank und zugehöriger Schlüssel zusammenpassen. Eine neuere Nightly kann die Datenbank verändern und einen Rückweg erschweren. Eine gemeinsame Datenbank wird hier nicht eingerichtet.

## Updates

Beide Dockerfiles pinnen konkrete upstream Tags. Für einen lokalen Vorschlag neuer Versionen im Repository-Stamm `python tools/update_versions.py` ausführen. Mit `--apply` werden Dockerfiles, Add-on-Versionen und Changelogs aktualisiert. Anschließend Änderungen prüfen und in das eigene Repository übernehmen. Der tägliche GitHub-Workflow prüft auf neuere Tags und zeigt verfügbare Änderungen im Job-Log. Er veröffentlicht keine Änderungen automatisch.

Die Nightly-Tags folgen dem von AIOStreams veröffentlichten Format. Die Updateprüfung nutzt die öffentlich sichtbaren Docker-Hub-Tags; gebaut wird aus GHCR. Bei Änderungen der Veröffentlichungsstruktur kann eine Anpassung nötig sein.

## Herkunft

Startdateien, Dokumentation und Bilddateien basieren auf dem verlinkten Add-on. Die Bilddateien stammen laut Vorbild aus dem GPL-3.0-lizenzierten AIOStreams-Projekt. Das Vorbild weist keine eigene Repository-Lizenz aus. Vor einer öffentlichen Weiterveröffentlichung die Nutzungsrechte der übernommenen Dateien klären.

## Prüfung

Die Dateien wurden lokal auf Konsistenz geprüft. Ein tatsächlicher Build und Start auf Home Assistant OS wurden in dieser Umgebung nicht durchgeführt.
