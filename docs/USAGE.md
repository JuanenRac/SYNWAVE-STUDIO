# Using SYNWAVE-STUDIO

**Draft.** Studio follows the draft API of SYNWAVE-SERVER and has been tried only against its simulated subsystem. Nothing has run on SYNWAVE hardware.
No action in Studio leads to transmission.

## Run it on one computer

1. Start SYNWAVE-SERVER with a security file (users and token digests are described in its `docs/API.md`) and allow the origin of Studio for the live channel:

   ```bash
   SYNWAVE_SECURITY_FILE=/path/outside/the/repository/security.json SYNWAVE_ALLOWED_ORIGINS=http://127.0.0.1:5179 npm start
   ```

2. Start Studio and open `http://127.0.0.1:5179`:

   ```bash
   npm ci
   npm run dev
   ```

`SYNWAVE_SERVER_URL` changes the server that the development proxy reaches (default `http://127.0.0.1:8470`). The server sends no CORS headers, so a built
Studio (`npm run build`, folder `dist/`) has to be served from the same origin as `/api` and `/ws`, behind a TLS proxy.

Without `SYNWAVE_ALLOWED_ORIGINS` Studio still works by asking every 2 s, but it receives no events.

## Sign in

The user name is the `actor` of the token in the security file: the server refuses an order that names another. The API does not tell a client its role,
so Studio offers the actions and shows the refusal when the role may not.

The token stays in memory only. With "remember me" it is written to the storage of the browser until sign out; do not use it on a shared computer.

## What is shown

| Area | Content |
|---|---|
| Header | Connection, transmitter state, RF condition, user, critical alarms |
| Dashboard | Subsystem health, configuration generation, transmit conditions not met, telemetry |
| Profiles | Configuration transaction. Profiles themselves are not implemented |
| Alarms | Active and closed alarms, acknowledgement, events since the session started |

The other areas are empty. Clearing a latched fault and the mute request are not in Studio yet.

Freshness is also judged in the browser: a reading that stops arriving is shown as stale after 3 s (or three sample periods), and state older than 6 s as
unknown. These are display rules, not limits of the equipment.

## Test against the server

With SYNWAVE-SERVER built next to this repository (or in `SYNWAVE_SERVER_DIR`):

```bash
npm run test:server
```

It starts the server on port 8479 with users and tokens made for that run only.
