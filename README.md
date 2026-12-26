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
  <b>English</b> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

**The web application to configure and operate SYNWAVE from a computer.**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**Honest status:** This repository is at an early stage. On a bench, it runs on a Raspberry Pi Compute Module 5 next to SYNWAVE-SERVER. The radio part is simulated: there is no FPGA, RF stage or transmitter, and nothing is transmitted.

---

## 📋 At a glance

| | |
|---|---|
| Version | `0.1.6` |
| Maturity | Functional |
| Stack | React 19, TypeScript, Vite |
| Target | Web browser |
| License | GPL-3.0-or-later |
| Tests | 509 (`vitest`) |

## 📡 What it is

The web application to configure and operate SYNWAVE from a computer.

SYNWAVE is a digital FM (87-108 MHz) and DAB (174-230 MHz) transmitter and exciter project with a low-level RF output for external power amplifiers. These are design targets, not measured figures.

## 🧩 Architecture

<p align="center">
  <img src="images/architecture.svg" alt="Architecture" width="100%">
</p>

It talks only to SYNWAVE-SERVER. It cannot enable RF by itself: permission is decided by the server side and, last, by the hardware.

### Verifying downloads

The packages of a release are signed with Ed25519. The public key is [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) and the steps to check a download are in [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md).

## 🔧 What is here today

A first Studio over the draft API of SYNWAVE-SERVER, tried against its simulated subsystem: sign-in with a token or with a user and password (optional one-time code), users and roles, the audit and server backups, offering only what the role of the user may do, dashboard with telemetry quality and freshness, alarms with acknowledgement and clearing of latched faults, a request to mute RF, events and the configuration transaction with its guards, in eight languages. A permanent header stays in view with a transmitter status panel (state, RF condition, a telemetry summary that warns when readings are old, and the active alarms), and the request to mute RF is always within reach. A contract test checks that every route, body and error code the client uses is in the SYNWAVE-CORE contract and in the TypeScript client of SYNWAVE-SDK. It has twenty themes, with light, dark and high contrast ones (the main one in the white, silver, red and black of the logo), and can follow the system setting; a theme changes only colours. The status panel shows whether a request to mute was requested, confirmed by a reading or not confirmed. For an administrator, the Maintenance area offers program updates from GitHub or from a signed package, which are off by default in the server. The Programme area shows the timetable, what is in force, the coming changes and a manual override. The status panel also shows the time reference and the "local only" lock, updates are confirmed twice and can be scheduled, an administrator sees the information, log and diagnostics of the server, and there is a Help area. The Analyzer area shows what the RF analyzer received, with relative, uncalibrated levels, and the Alarms area shows the notice channels of the server. Part of the menu is still empty. The RF area asks to arm and to activate the simulated transmitter and stops it from any area. Arming and activation go only to a simulated supervisor, are off unless the server switches them on and need a confirmation; nothing is transmitted. Running it is described in docs/USAGE.md. The Broadcast area edits a DAB multiplex with its capacity saves it to a file and, with a server set up for it, applies it after a confirmation to the simulated DAB chain service and can go back to the previous one; the PA and Power areas show the live readings, simulated for now, with meters, graphs and the history of the server. The FM and DAB areas show each channel as the server reports it (levels, MPX spectrum, pilot and RDS; ensemble, services, capacity, ETI and EDI), and the Settings area changes every setting of the server catalog with search, confirmation and undo; the figures are simulated for now and marked so. The Analyzer area also has a live spectrum and waterfall, with zoom, two markers, pause, max hold, average, band names and PNG and CSV export, and lists the signals found with the DAB constellation and impulse response when the analyzer gives them; tried on synthetic data only.

The RDS settings are shown in four levels that each user chooses (basic, intermediate, advanced, complete), with saved presets, a weekly timetable and data sources; the PA area sets the output level by time of day, also in four levels. The Broadcast area edits the multiplex of the internet radio streaming stations (services, sub-channels, outputs and functions, each with its switch). None of this has been tried with a receiver or a transmitter. Studio also applies the network settings of the DAB chain and of the streaming stations, where a station can take its audio from an external encoder. The Analyzer area draws the spectra against their masks, lists the transmitters identified and sets the limits that raise alarms. The All outputs page shows the 8 FM and 4 DAB outputs and switches each one, on a simulated server.

## 📸 Screenshots

Taken from the running Studio against SYNWAVE-SERVER with its simulated subsystem: every value shown is simulated, not a measurement of hardware. `tools/screenshots.mjs` (workflow `Screenshots`) takes them again.

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Sign-in with a token" width="80%">
  <br>
  <sub>Sign-in with a token</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard: transmitter status and telemetry (simulated)" width="90%">
  <br>
  <sub>Dashboard: transmitter status and telemetry (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="Audio processor: meters at input and output, listening and every stage (simulated signal)" width="90%">
  <br>
  <sub>Audio processor: meters at input and output, listening and every stage (simulated signal)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="Schedule grid: a week of made-up programmes" width="90%">
  <br>
  <sub>Schedule grid: a week of made-up programmes</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="Live spectrum and waterfall of the RF analyzer (simulated signal, levels not calibrated)" width="90%">
  <br>
  <sub>Live spectrum and waterfall of the RF analyzer (simulated signal, levels not calibrated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="Dashboard with simulated faults: alarms and RF muted by a fault" width="90%">
  <br>
  <sub>Dashboard with simulated faults: alarms and RF muted by a fault</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="Alarms and events (simulated)" width="90%">
  <br>
  <sub>Alarms and events (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="Request to mute RF, asked for confirmation" width="90%">
  <br>
  <sub>Request to mute RF, asked for confirmation</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="Streaming stations of a DAB+ multiplex: capacity, level meters and the encoder of each card (test tones, software only)" width="90%">
  <br>
  <sub>Streaming stations of a DAB+ multiplex: capacity, level meters and the encoder of each card (test tones, software only)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="Editing a station: the choice of encoder and the options it supports" width="70%">
  <br>
  <sub>Editing a station: the choice of encoder and the options it supports</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="The stations on a narrow screen" width="40%">
  <br>
  <sub>The stations on a narrow screen</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="Configuration transaction, before the commit" width="90%">
  <br>
  <sub>Configuration transaction, before the commit</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="Configuration transaction completed" width="90%">
  <br>
  <sub>Configuration transaction completed</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="DAB multiplex editor: sub-channels, services and capacity" width="90%">
  <br>
  <sub>DAB multiplex editor: sub-channels, services and capacity</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="FM panel: levels, MPX spectrum, pilot and RDS (simulated)" width="90%">
  <br>
  <sub>FM panel: levels, MPX spectrum, pilot and RDS (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="DAB panel: ensemble, services, capacity, ETI and EDI (simulated)" width="90%">
  <br>
  <sub>DAB panel: ensemble, services, capacity, ETI and EDI (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Settings generated from the server catalog, with search" width="90%">
  <br>
  <sub>Settings generated from the server catalog, with search</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="Configuration, Server tab (administrator): the settings the server offers, with the session duration" width="90%">
  <br>
  <sub>Configuration, Server tab (administrator): the settings the server offers, with the session duration</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="Validation: the preflight check of the server, condition by condition (simulated)" width="90%">
  <br>
  <sub>Validation: the preflight check of the server, condition by condition (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="Synchronisation: the time reference and the time left without it (simulated)" width="90%">
  <br>
  <sub>Synchronisation: the time reference and the time left without it (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="Network: discovery and pairing of phones, station service, EDI destinations" width="90%">
  <br>
  <sub>Network: discovery and pairing of phones, station service, EDI destinations</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="About: versions, services and links" width="90%">
  <br>
  <sub>About: versions, services and links</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="Power amplifier panel: power, standing wave ratio, temperatures and fans (simulated)" width="90%">
  <br>
  <sub>Power amplifier panel: power, standing wave ratio, temperatures and fans (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="Power supply panel: voltages, currents and consumption (simulated)" width="90%">
  <br>
  <sub>Power supply panel: voltages, currents and consumption (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="Dashboard on a narrow screen (simulated)" width="40%">
  <br>
  <sub>Dashboard on a narrow screen (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="Sign-in with a user name and password" width="80%">
  <br>
  <sub>Sign-in with a user name and password</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="Security: own account, users with their roles and the audit (its times are covered)" width="90%">
  <br>
  <sub>Security: own account, users with their roles and the audit (its times are covered)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Switching on two-step verification (the QR code and the secret are covered)" width="90%">
  <br>
  <sub>Switching on two-step verification (the QR code and the secret are covered)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Recovery codes, shown only once (covered here)" width="90%">
  <br>
  <sub>Recovery codes, shown only once (covered here)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="Maintenance: a signed package checked and waiting (simulated update, package made for the capture), and the backup" width="90%">
  <br>
  <sub>Maintenance: a signed package checked and waiting (simulated update, package made for the capture), and the backup</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="Dashboard in the light brand theme (simulated)" width="90%">
  <br>
  <sub>Dashboard in the light brand theme (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Dashboard in the Midnight theme (simulated)" width="90%">
  <br>
  <sub>Dashboard in the Midnight theme (simulated)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Dashboard in the dark high-contrast theme (simulated)" width="90%">
  <br>
  <sub>Dashboard in the dark high-contrast theme (simulated)</sub>
</p>

## 📊 Project status

| Item | State |
|---|---|
| Structure, tests and CI | 🟡 |
| Features | 🟡 |
| Validation on real hardware | 🟡 |

🟡 started, 💡 planned, 🔴 not done.

## 📂 Repository structure

```text
SYNWAVE-STUDIO/
├── .github/
│       # Workflows and templates
├── docs/
│       # Documentation and figure sources
├── images/
│       # Banner, icon and figures
├── public/
│       # Static files
├── src/
│       # Source code
├── tools/
│       # Repository tools and validator
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # This document in eight languages
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # Contribution, conduct, security and support
├── .gitattributes, .gitignore
│       # Git settings
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # Build configuration
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # Build, test and run launchers
├── CHANGELOG.md
│       # Change history
├── index.html
│       # Entry page
├── LICENSE
│       # License text
└── synwave.project.json
        # Project manifest
```

<p align="center">
  <img src="images/repository-structure.svg" alt="Repository structure" width="100%">
</p>

## 🚀 Getting started

Check the repository, then build and test it. Builds also run in GitHub Actions.

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ Safety

Nothing transmits by default. Arming is separate from configuring, the independent hardware RF inhibit has the last word, and a stale or missing value is unknown, never good. Transmitting requires a licence in most countries.

## 🔗 Related repositories

**SYNWAVE** is made of independent repositories. Each one has its own version, its own tests and its own README; this is the whole family:

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - The shared model of SYNWAVE: the contracts and definitions the other repositories build on.
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - The public documentation of SYNWAVE and the tools that draw the brand and write the README files of every repository.
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - The server of SYNWAVE: the single point that clients talk to for API, state and orchestration.
* **SYNWAVE-STUDIO** (this repository) - The web application to configure and operate SYNWAVE from a computer.
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - The local console of the equipment, on an ESP32-P4 touch display.
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - A panel of its own for the bench or the wall: a 10.1 inch ESP32-P4 touch screen that works on its own and reaches the server over Ethernet or Wi-Fi.
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - The Android application to supervise and control SYNWAVE from a phone or tablet.
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - The iPhone application to supervise and control SYNWAVE, a port of the Android one.
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - The Wear OS application for alerts and a short status summary on the wrist.
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - Media ingest: sources, buffers, resampling and metadata before encoding.
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - The encoding engines of SYNWAVE, developed by the project.
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - Multiplexing per broadcast standard, for FM and DAB.
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - Scheduling and coordination of the services on air: profiles, continuity and failover.
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - The boundary between the services and the hardware: abstraction, drivers and supervision.
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - The FPGA design: the real-time part of the signal path and its hardware guards.
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - RF control: profiles, permission to transmit, calibration data and telemetry.
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - Acquisition and measurement on a coupled sample of the output signal.
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - The design files of the carrier board: converters, clocks, low-level RF and interlock.
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - The design of separate FM and DAB power amplifier stages with their filters and cooling.
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - The design of the power supplies, DC distribution, protections and power-up order.
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - The firmware of the controllers inside the modules: amplifier pallets, supplies and auxiliary supervisor.
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - The Linux image of the compute module, with its services, updates and recovery.
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - Delivery: packaging, signing, component lists, deployment and rollback.
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - Developer tools: validators, diagnostics, log analysis and laboratory helpers.
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - Simulators, conformance vectors and test benches for the whole ecosystem.
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - Client libraries for programs that use the public API of SYNWAVE.
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - Finds, installs and updates the SYNWAVE repositories on a computer, one project at a time, from the command line or a window in eight languages.

## 👤 Author

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 License

See [LICENSE](LICENSE) (GPL-3.0-or-later).
