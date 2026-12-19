# SYNWAVE-STUDIO architecture

The web application to configure and operate SYNWAVE from a computer.

It talks only to SYNWAVE-SERVER. It cannot enable RF by itself: permission is decided by the server side and, last, by the hardware.

Flow: Operator (web browser) -> SYNWAVE-STUDIO (views and languages) -> SYNWAVE-SERVER (public API).

## Today

A React and TypeScript shell with the thirteen areas in the menu, eight languages, the brand colours and tests. The areas are empty placeholders.

![Architecture](../images/architecture.svg)
