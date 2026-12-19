# SYNWAVE-STUDIO architecture

The web application to configure and operate SYNWAVE from a computer.

It talks only to SYNWAVE-SERVER. It cannot enable RF by itself: permission is decided by the server side and, last, by the hardware.

Flow: Operator (web browser) -> SYNWAVE-STUDIO (views and languages) -> SYNWAVE-SERVER (public API).

## Today

A first Studio over the draft API of SYNWAVE-SERVER, tried against its simulated subsystem: sign-in with a token, offering only what the role of the user may do, dashboard with telemetry quality and freshness, alarms with acknowledgement and clearing of latched faults, a request to mute RF, events and the configuration transaction with its guards, in eight languages. The other areas of the menu are still empty. No action leads to transmission. Running it is described in docs/USAGE.md.

![Architecture](../images/architecture.svg)
