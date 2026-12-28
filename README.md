# AIOStreams für Home Assistant OS

Ein einzelnes Add-on mit dem Slug `aiostreams`, Port **3000** und einem persistenten Datenverzeichnis. Basis ist [Ben Kellys AIOStreams-Add-on](https://github.com/benkelly/ha-addons/tree/main/aiostreams), das das [offizielle AIOStreams-Image](https://github.com/Viren070/AIOStreams) verwendet.

## Aktueller Stand

<!-- release-status:start -->
| Komponente | Version |
| --- | --- |
| Kanal | Nightly |
| AIOStreams | `2026.12.28.1555-nightly` |
| HAOS-Add-on | `1.0.1` |
<!-- release-status:end -->

Die Angaben werden bei jedem Kanal- oder Versionswechsel automatisch aktualisiert. Alle Änderungen stehen im [Changelog](CHANGELOG.md).

## Installation

1. Den Inhalt dieses Ordners als eigenes GitHub-Repository veröffentlichen. `repository.yaml` liegt im Stammverzeichnis.
2. Die Repository-URL in Home Assistant unter Einstellungen → Add-ons → Add-on-Store → Repositories hinzufügen.
3. AIOStreams installieren. In der Konfiguration `BASE_URL` auf die erreichbare Adresse setzen, beispielsweise `http://homeassistant.local:3000`.
4. Add-on starten. Die übrigen Optionen entsprechen der Vorlage.

## Stable und Nightly wechseln

Der Kanal wird im eigenen GitHub-Repository über **Actions → Update AIOStreams channel → Run workflow** ausgewählt.

- `nightly` wählt das neueste veröffentlichte Nightly-Image.
- `stable` wählt das neueste stabile Image, auch wenn dessen Upstream-Version kleiner als die Nightly-Version ist.
- `current` aktualisiert den aktuell ausgewählten Kanal.

Der Workflow aktualisiert den Image-Tag und erhöht die **Add-on-Version** unabhängig von der Upstream-Version. Nach dem Commit erkennt Home Assistant das Update beim nächsten Abruf des Add-on-Repositorys. Das Update dort installieren. Slug, Port und `/data` bleiben bei Updates innerhalb dieses Repositorys gleich.

Der tägliche Workflow prüft den gewählten Kanal und veröffentlicht verfügbare Versionsänderungen im selben GitHub-Branch. Für Home Assistant das Repository vom Standardbranch verwenden. GitHub Actions muss für das Repository aktiviert sein und der Workflow muss auf den Branch schreiben können. Branch-Schutz kann direkte Commits verhindern. Bei geschützten Branches kann das Skript lokal ausgeführt und die Änderung per Pull Request übernommen werden.

## Lokal aktualisieren

Mit Node.js 22 oder neuer im Repository-Stamm ausführen

    node tools/update-channel.mjs --channel nightly --apply
    node tools/update-channel.mjs --channel stable --apply

Ohne `--apply` zeigt das Skript nur die geplante Änderung. Anschließend die Änderungen committen und ins eigene Repository übernehmen. Die Tags werden über Docker Hub ermittelt, das Add-on baut aus GHCR. Beide Registries müssen den ausgewählten Tag bereitstellen.

## Hinweise

Der Kanal wird über GitHub gewechselt. Home Assistant bietet für ein Add-on keinen nativen Stable/Nightly-Schalter, der das im Dockerfile festgelegte Basisimage pro Installation umstellt. Es gibt hier nur ein Add-on und keinen zusätzlichen Port.

Vor dem Wechsel ein Home-Assistant-Backup erstellen. Nightly kann die Datenbank ändern. Ein späterer Wechsel zu Stable garantiert keine Rückwärtskompatibilität der Datenbank. Bei Problemen kann ein Backup von vor dem Wechsel nötig sein.

Wer bereits Ben Kellys Add-on installiert hat, erhält durch das Hinzufügen dieses Repositorys eine separate Installation. Für die einmalige Übernahme die Daten und den zugehörigen Schlüssel sichern. Danach bleiben die Daten bei Updates dieses Add-ons erhalten.

Die Vorlage weist keine eigene Repository-Lizenz aus. Vor öffentlicher Weiterveröffentlichung die Nutzungsrechte der übernommenen Dateien klären. Die Bilddateien stammen laut Vorlage aus dem GPL-3.0-lizenzierten AIOStreams-Projekt.

Die Skripte und Versionsauswahl wurden lokal geprüft. Ein Docker-Build und ein Start auf HAOS wurden hier nicht durchgeführt.
