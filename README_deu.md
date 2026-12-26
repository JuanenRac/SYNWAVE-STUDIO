<!-- =============================================================================
SYNWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/SYNWAVE_BANNER.svg" alt="SYNWAVE-STUDIO banner" width="100%">
</p>

# SYNWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <b>Deutsch</b> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

**Die Webanwendung, um SYNWAVE von einem Computer aus zu konfigurieren und zu bedienen.**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**Ehrlicher Stand:** Dieses Repository ist in einer frühen Phase. Am Prüftisch läuft es auf einem Raspberry Pi Compute Module 5 neben SYNWAVE-SERVER. Der Funkteil ist simuliert: Es gibt weder FPGA noch HF-Stufe noch Sender, und nichts wird gesendet.

---

## 📋 Auf einen Blick

| | |
|---|---|
| Version | `0.1.6` |
| Reifegrad | Funktionsfähig |
| Technik | React 19, TypeScript, Vite |
| Ziel | Webbrowser |
| Lizenz | GPL-3.0-or-later |
| Tests | 509 (`vitest`) |

## 📡 Worum es geht

Die Webanwendung, um SYNWAVE von einem Computer aus zu konfigurieren und zu bedienen.

SYNWAVE ist ein Projekt für einen digitalen FM- (87-108 MHz) und DAB-Sender und -Steuersender (174-230 MHz) mit HF-Kleinsignalausgang für externe Verstärker. Es sind Entwurfsziele, keine Messwerte.

## 🧩 Architektur

<p align="center">
  <img src="images/architecture.svg" alt="Architektur" width="100%">
</p>

Sie spricht nur mit SYNWAVE-SERVER. Sie kann HF nicht selbst freigeben: Die Erlaubnis erteilt die Serverseite und zuletzt die Hardware.

### Downloads prüfen

Die Pakete einer Version sind mit Ed25519 signiert. Der öffentliche Schlüssel ist [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem), die Schritte zum Prüfen eines Downloads stehen in [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md) (auf Englisch).

## 🔧 Was heute vorhanden ist

Ein erstes Studio über dem API-Entwurf von SYNWAVE-SERVER, gegen dessen simuliertes Teilsystem erprobt: Anmeldung mit Token oder mit Benutzer und Passwort (optionaler Einmalcode), Benutzer und Rollen, Audit und Server-Sicherungen, angeboten wird nur, was die Rolle des Benutzers darf, Übersicht mit Qualität und Aktualität der Telemetrie, Alarme mit Quittierung und Löschen gespeicherter Fehler, Anforderung der HF-Stummschaltung, Ereignisse und die Konfigurationstransaktion mit ihren Schutzbedingungen, in acht Sprachen. Eine dauerhafte Kopfzeile bleibt im Blick, mit einem Statuspanel des Senders (Zustand, HF-Bedingung, eine Telemetriezusammenfassung, die vor veralteten Messwerten warnt, und die aktiven Alarme); die Anforderung der HF-Stummschaltung ist immer erreichbar. Ein Vertragstest prüft, dass jede Route, jeder Body und jeder Fehlercode des Clients im Vertrag von SYNWAVE-CORE und im TypeScript-Client von SYNWAVE-SDK steht. Es hat zwanzig Themes, helle, dunkle und kontrastreiche (das Haupt-Theme in Weiß, Silber, Rot und Schwarz des Logos), und kann der Systemeinstellung folgen; ein Theme ändert nur Farben. Das Statuspanel zeigt, ob die Stummschaltung angefordert, durch einen Messwert bestätigt oder nicht bestätigt ist. Für Administratoren bietet der Wartungsbereich Programm-Updates aus GitHub oder aus einem signierten Paket, die im Server standardmäßig abgeschaltet sind. Der Bereich Programm zeigt den Programmplan, was gerade gilt, die kommenden Änderungen und eine manuelle Übersteuerung. Die Statusleiste zeigt auch die Zeitreferenz und die Sperre „nur lokal“, Updates werden zweimal bestätigt und lassen sich planen, ein Administrator sieht Informationen, Protokoll und Diagnose des Servers, und es gibt einen Hilfebereich. Der Bereich Analysator zeigt, was der HF-Analysator empfangen hat, mit relativen, unkalibrierten Pegeln, und der Bereich Alarme zeigt die Benachrichtigungskanäle des Servers. Ein Teil des Menüs ist noch leer. Der Bereich RF fordert Scharfschalten und Aktivieren des simulierten Senders an, und Stopp gibt es in jedem Bereich. Beides geht nur an eine simulierte Überwachung, ist aus, solange der Server es nicht einschaltet, und verlangt eine Bestätigung; es wird nichts gesendet. Der Start ist in docs/USAGE.md beschrieben. Der Sendebereich bearbeitet einen DAB-Multiplex mit seiner Kapazität speichert ihn in eine Datei und wendet ihn mit dafür eingerichtetem Server nach einer Bestätigung auf den simulierten DAB-Kettendienst an, mit Rückkehr zum vorigen; die Bereiche PA und Stromversorgung zeigen die laufenden, vorerst simulierten Messwerte mit Anzeigen, Kurven und dem Verlauf des Servers. Die Bereiche UKW und DAB zeigen jeden Kanal, wie der Server ihn meldet (Pegel, MPX-Spektrum, Pilotton und RDS; Ensemble, Programme, Kapazität, ETI und EDI), und der Bereich Einstellungen ändert jede Einstellung aus dem Katalog des Servers mit Suche, Bestätigung und Rücknahme; die Werte sind vorerst simuliert und so markiert. Der Bereich Analysator hat außerdem ein Live-Spektrum mit Wasserfall, mit Zoom, zwei Markern, Pause, Maximalwerten, Mittelwert, Bandnamen und Export als PNG und CSV, und listet die gefundenen Signale auf, mit DAB-Konstellation und Impulsantwort, wenn der Analysator sie liefert; nur mit synthetischen Daten erprobt.

Die RDS-Einstellungen erscheinen in vier Stufen, die jeder Benutzer wählt (Grund, Mittel, Fortgeschritten, Vollständig), mit gespeicherten Voreinstellungen, Wochenplan und Datenquellen; der PA-Bereich stellt den Ausgangspegel nach Tageszeit ein, ebenfalls in vier Stufen. Der Sendebereich bearbeitet den Multiplex der Internetradio-Streams (Dienste, Subkanäle, Ausgänge und Funktionen, jede mit Schalter). Nichts davon wurde mit einem Empfänger oder Sender erprobt. Studio wendet außerdem die Netzwerkeinstellungen der DAB-Kette und der Internetradio-Streams an; dort kann ein Sender sein Audio von einem externen Encoder beziehen. Der Analysator-Bereich zeichnet die Spektren gegen ihre Masken, listet die erkannten Sender auf und stellt die Grenzwerte ein, die Alarm auslösen. Die Seite Alle Ausgänge zeigt die 8 UKW- und 4 DAB-Ausgänge und schaltet jeden einzeln, auf einem simulierten Server.

## 📸 Bildschirmfotos

Aufgenommen aus dem laufenden Studio gegen SYNWAVE-SERVER mit seinem simulierten Teilsystem: alle Werte sind simuliert, keine Messungen an Hardware. `tools/screenshots.mjs` (Workflow `Screenshots`) nimmt sie neu auf.

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Anmeldung mit einem Token" width="80%">
  <br>
  <sub>Anmeldung mit einem Token</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Übersicht: Senderstatus und Telemetrie (simuliert)" width="90%">
  <br>
  <sub>Übersicht: Senderstatus und Telemetrie (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="Audioprozessor: Pegelmesser an Ein- und Ausgang, Mithören und alle Stufen (simuliertes Signal)" width="90%">
  <br>
  <sub>Audioprozessor: Pegelmesser an Ein- und Ausgang, Mithören und alle Stufen (simuliertes Signal)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="Programmraster: eine Woche mit erfundenen Sendungen" width="90%">
  <br>
  <sub>Programmraster: eine Woche mit erfundenen Sendungen</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="Live-Spektrum und Wasserfall des HF-Analysators (simuliertes Signal, Pegel unkalibriert)" width="90%">
  <br>
  <sub>Live-Spektrum und Wasserfall des HF-Analysators (simuliertes Signal, Pegel unkalibriert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="Übersicht mit simulierten Fehlern: Alarme und durch Fehler stummgeschaltete HF" width="90%">
  <br>
  <sub>Übersicht mit simulierten Fehlern: Alarme und durch Fehler stummgeschaltete HF</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="Alarme und Ereignisse (simuliert)" width="90%">
  <br>
  <sub>Alarme und Ereignisse (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="Anforderung zum Stummschalten der HF mit Bestätigung" width="90%">
  <br>
  <sub>Anforderung zum Stummschalten der HF mit Bestätigung</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="Internetsender eines DAB+-Multiplex: Kapazität, Pegelanzeigen und der Encoder jeder Karte (Testtöne, nur Software)" width="90%">
  <br>
  <sub>Internetsender eines DAB+-Multiplex: Kapazität, Pegelanzeigen und der Encoder jeder Karte (Testtöne, nur Software)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="Einen Sender bearbeiten: Wahl des Encoders und die Optionen, die er unterstützt" width="70%">
  <br>
  <sub>Einen Sender bearbeiten: Wahl des Encoders und die Optionen, die er unterstützt</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="Die Sender auf einem schmalen Bildschirm" width="40%">
  <br>
  <sub>Die Sender auf einem schmalen Bildschirm</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="Konfigurationstransaktion vor dem Übernehmen" width="90%">
  <br>
  <sub>Konfigurationstransaktion vor dem Übernehmen</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="Abgeschlossene Konfigurationstransaktion" width="90%">
  <br>
  <sub>Abgeschlossene Konfigurationstransaktion</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="Editor des DAB-Multiplex: Subkanäle, Dienste und Kapazität" width="90%">
  <br>
  <sub>Editor des DAB-Multiplex: Subkanäle, Dienste und Kapazität</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="UKW-Ansicht: Pegel, MPX-Spektrum, Pilotton und RDS (simuliert)" width="90%">
  <br>
  <sub>UKW-Ansicht: Pegel, MPX-Spektrum, Pilotton und RDS (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="DAB-Ansicht: Ensemble, Programme, Kapazität, ETI und EDI (simuliert)" width="90%">
  <br>
  <sub>DAB-Ansicht: Ensemble, Programme, Kapazität, ETI und EDI (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Einstellungen aus dem Katalog des Servers, mit Suche" width="90%">
  <br>
  <sub>Einstellungen aus dem Katalog des Servers, mit Suche</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="Konfiguration, Reiter Server (Administrator): die Einstellungen des Servers, mit der Sitzungsdauer" width="90%">
  <br>
  <sub>Konfiguration, Reiter Server (Administrator): die Einstellungen des Servers, mit der Sitzungsdauer</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="Validierung: die Vorabprüfung des Servers, Bedingung für Bedingung (simuliert)" width="90%">
  <br>
  <sub>Validierung: die Vorabprüfung des Servers, Bedingung für Bedingung (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="Synchronisation: die Zeitreferenz und die verbleibende Zeit ohne sie (simuliert)" width="90%">
  <br>
  <sub>Synchronisation: die Zeitreferenz und die verbleibende Zeit ohne sie (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="Netzwerk: Erkennung und Kopplung von Telefonen, Senderdienst, EDI-Ziele" width="90%">
  <br>
  <sub>Netzwerk: Erkennung und Kopplung von Telefonen, Senderdienst, EDI-Ziele</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="Info: Versionen, Dienste und Links" width="90%">
  <br>
  <sub>Info: Versionen, Dienste und Links</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="Verstärkeransicht: Leistung, Stehwellenverhältnis, Temperaturen und Lüfter (simuliert)" width="90%">
  <br>
  <sub>Verstärkeransicht: Leistung, Stehwellenverhältnis, Temperaturen und Lüfter (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="Versorgungsansicht: Spannungen, Ströme und Verbrauch (simuliert)" width="90%">
  <br>
  <sub>Versorgungsansicht: Spannungen, Ströme und Verbrauch (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="Übersicht auf einem schmalen Bildschirm (simuliert)" width="40%">
  <br>
  <sub>Übersicht auf einem schmalen Bildschirm (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="Anmeldung mit Benutzername und Passwort" width="80%">
  <br>
  <sub>Anmeldung mit Benutzername und Passwort</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="Sicherheit: eigenes Konto, Benutzer mit ihren Rollen und das Protokoll (Uhrzeiten abgedeckt)" width="90%">
  <br>
  <sub>Sicherheit: eigenes Konto, Benutzer mit ihren Rollen und das Protokoll (Uhrzeiten abgedeckt)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Einschalten der Zwei-Schritt-Prüfung (QR-Code und Geheimnis sind abgedeckt)" width="90%">
  <br>
  <sub>Einschalten der Zwei-Schritt-Prüfung (QR-Code und Geheimnis sind abgedeckt)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Wiederherstellungscodes, nur einmal angezeigt (hier abgedeckt)" width="90%">
  <br>
  <sub>Wiederherstellungscodes, nur einmal angezeigt (hier abgedeckt)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="Wartung: ein signiertes, geprüftes und wartendes Paket (simulierte Aktualisierung, Paket für die Aufnahme erzeugt) und die Sicherung" width="90%">
  <br>
  <sub>Wartung: ein signiertes, geprüftes und wartendes Paket (simulierte Aktualisierung, Paket für die Aufnahme erzeugt) und die Sicherung</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="Übersicht im hellen Markendesign (simuliert)" width="90%">
  <br>
  <sub>Übersicht im hellen Markendesign (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Übersicht im Design Midnight (simuliert)" width="90%">
  <br>
  <sub>Übersicht im Design Midnight (simuliert)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Übersicht im dunklen Design mit hohem Kontrast (simuliert)" width="90%">
  <br>
  <sub>Übersicht im dunklen Design mit hohem Kontrast (simuliert)</sub>
</p>

## 📊 Projektstatus

| Punkt | Stand |
|---|---|
| Struktur, Tests und CI | 🟡 |
| Funktionen | 🟡 |
| Prüfung auf echter Hardware | 🟡 |

🟡 begonnen, 💡 geplant, 🔴 nicht erfolgt.

## 📂 Aufbau des Repositorys

```text
SYNWAVE-STUDIO/
├── .github/
│       # Workflows und Vorlagen
├── docs/
│       # Dokumentation und Grafikquellen
├── images/
│       # Banner, Symbol und Grafiken
├── public/
│       # Statische Dateien
├── src/
│       # Quellcode
├── tools/
│       # Werkzeuge und Prüfskript
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # Dieses Dokument in acht Sprachen
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # Mitarbeit, Verhalten, Sicherheit und Support
├── .gitattributes, .gitignore
│       # Git-Einstellungen
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # Build-Konfiguration
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # Startskripte für Bauen, Testen und Ausführen
├── CHANGELOG.md
│       # Änderungsverlauf
├── index.html
│       # Einstiegsseite
├── LICENSE
│       # Lizenztext
└── synwave.project.json
        # Projektmanifest
```

<p align="center">
  <img src="images/repository-structure.svg" alt="Aufbau des Repositorys" width="100%">
</p>

## 🚀 Erste Schritte

Prüfen Sie das Repository, dann bauen und testen Sie es. Builds laufen auch in GitHub Actions.

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ Sicherheit

Standardmäßig wird nichts gesendet. Scharfschalten ist vom Konfigurieren getrennt, die unabhängige Hardware-HF-Sperre hat das letzte Wort, und ein veralteter oder fehlender Wert ist unbekannt, nie gültig. Senden erfordert in den meisten Ländern eine Lizenz.

## 🔗 Verwandte Repositorys

**SYNWAVE** besteht aus unabhängigen Repositorys. Jedes hat seine eigene Version, eigene Tests und ein eigenes README; das ist die ganze Familie:

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - Das gemeinsame Modell von SYNWAVE: die Verträge und Definitionen, auf denen die anderen Repositorys aufbauen.
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - Die öffentliche Dokumentation von SYNWAVE und die Werkzeuge, die die Marke zeichnen und die README-Dateien aller Repositorys schreiben.
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - Der Server von SYNWAVE: der einzige Ansprechpunkt der Clients für API, Zustand und Orchestrierung.
* **SYNWAVE-STUDIO** (dieses Repository) - Die Webanwendung, um SYNWAVE von einem Computer aus zu konfigurieren und zu bedienen.
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - Die lokale Bedienkonsole des Geräts auf einem ESP32-P4-Touchdisplay.
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - Ein eigenständiges Bedienpult für Werkbank oder Wand: ein 10,1-Zoll-Touchbildschirm mit ESP32-P4, der für sich allein arbeitet und den Server über Ethernet oder WLAN erreicht.
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - Die Android-App, um SYNWAVE vom Telefon oder Tablet aus zu überwachen und zu steuern.
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - Die iPhone-App, um SYNWAVE zu überwachen und zu steuern, eine Portierung der Android-App.
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - Die Wear-OS-App für Warnungen und eine kurze Statusübersicht am Handgelenk.
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - Medieneingang: Quellen, Puffer, Resampling und Metadaten vor der Codierung.
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - Die projekteigenen Codierungs-Engines von SYNWAVE.
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - Multiplexing je nach Rundfunkstandard, für FM und DAB.
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - Planung und Koordination der ausgestrahlten Dienste: Profile, Kontinuität und Ausfallumschaltung.
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - Die Grenze zwischen Diensten und Hardware: Abstraktion, Treiber und Überwachung.
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - Das FPGA-Design: der Echtzeitteil des Signalwegs und seine Schutzlogik.
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - HF-Steuerung: Profile, Sendefreigabe, Kalibrierdaten und Telemetrie.
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - Erfassung und Messung an einer ausgekoppelten Probe des Ausgangssignals.
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - Die Entwurfsdateien der Trägerplatine: Wandler, Takte, HF-Kleinsignal und Verriegelung.
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - Der Entwurf getrennter FM- und DAB-Endstufen mit Filtern und Kühlung.
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - Der Entwurf von Stromversorgung, Gleichstromverteilung, Schutz und Einschaltreihenfolge.
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - Die Firmware der Controller in den Modulen: Endstufenpaletten, Netzteile und Hilfsüberwachung.
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - Das Linux-Abbild des Rechenmoduls mit Diensten, Aktualisierung und Wiederherstellung.
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - Auslieferung: Paketierung, Signierung, Komponentenlisten, Bereitstellung und Rücknahme.
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - Entwicklerwerkzeuge: Prüfer, Diagnose, Protokollanalyse und Laborhilfen.
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - Simulatoren, Konformitätsvektoren und Prüfstände für das gesamte Ökosystem.
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - Client-Bibliotheken für Programme, die die öffentliche API von SYNWAVE nutzen.
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - Findet, installiert und aktualisiert die SYNWAVE-Repositorys auf einem Rechner, Projekt für Projekt, per Kommandozeile oder in einem Fenster in acht Sprachen.

## 👤 Autor

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 Lizenz

Siehe [LICENSE](LICENSE) (GPL-3.0-or-later).
