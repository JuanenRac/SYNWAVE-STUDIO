# SYNWAVE-STUDIO architecture

The web application to configure and operate SYNWAVE from a computer.

It talks only to SYNWAVE-SERVER. It cannot enable RF by itself: permission is decided by the server side and, last, by the hardware.

Flow: Operator (web browser) -> SYNWAVE-STUDIO (views and languages) -> SYNWAVE-SERVER (public API).

## Verifying downloads

The packages of a release are signed with Ed25519. The public key is [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) and the steps to check a download are in [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md).

## Today

A first Studio over the draft API of SYNWAVE-SERVER, tried against its simulated subsystem: sign-in with a token or with a user and password (optional one-time code), users and roles, the audit and server backups, offering only what the role of the user may do, dashboard with telemetry quality and freshness, alarms with acknowledgement and clearing of latched faults, a request to mute RF, events and the configuration transaction with its guards, in eight languages. A permanent header stays in view with a transmitter status panel (state, RF condition, a telemetry summary that warns when readings are old, and the active alarms), and the request to mute RF is always within reach. A contract test checks that every route, body and error code the client uses is in the SYNWAVE-CORE contract and in the TypeScript client of SYNWAVE-SDK. It has twenty themes, with light, dark and high contrast ones (the main one in the white, silver, red and black of the logo), and can follow the system setting; a theme changes only colours. The status panel shows whether a request to mute was requested, confirmed by a reading or not confirmed. For an administrator, the Maintenance area offers program updates from GitHub or from a signed package, which are off by default in the server. The Programme area shows the timetable, what is in force, the coming changes and a manual override. The status panel also shows the time reference and the "local only" lock, updates are confirmed twice and can be scheduled, an administrator sees the information, log and diagnostics of the server, and there is a Help area. The Analyzer area shows what the RF analyzer received, with relative, uncalibrated levels, and the Alarms area shows the notice channels of the server. Part of the menu is still empty. The RF area asks to arm and to activate the simulated transmitter and stops it from any area. Arming and activation go only to a simulated supervisor, are off unless the server switches them on and need a confirmation; nothing is transmitted. Running it is described in docs/USAGE.md. The Broadcast area edits a DAB multiplex with its capacity and saves it to a file, without sending it to the equipment; the PA and Power areas show the live readings, simulated for now, with meters, graphs and the history of the server. The FM and DAB areas show each channel as the server reports it (levels, MPX spectrum, pilot and RDS; ensemble, services, capacity, ETI and EDI), and the Settings area changes every setting of the server catalog with search, confirmation and undo; the figures are simulated for now and marked so.

![Architecture](../images/architecture.svg)
